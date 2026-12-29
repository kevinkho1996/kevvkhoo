import crypto from 'node:crypto'
import {
  CONTACT_LIMITS,
  hasLeadingZeroBits,
  type SanitizedContactPayload,
} from './contact-validation'

const PRODUCTION_ALLOWED_HOSTS = new Set([
  'kevinkantona.com',
  'www.kevinkantona.com',
])

// Fallback ephemeral secret used ONLY in local dev when no server secret env var is set
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex')

interface ChallengePayload {
  n: string // nonce
  t: number // issuedAt epoch ms
  d: number // PoW difficulty bits
  i: string // hashed IP prefix
}

interface RateBucket {
  timestamps: number[]
}

const memoryBuckets = new Map<string, RateBucket>()
const memoryUsedNonces = new Map<string, number>()

const MAX_MEMORY_ENTRIES = 2_000

function getChallengeSigningKey(): Buffer {
  const rawSecret =
    process.env.CONTACT_CHALLENGE_SECRET ||
    process.env.RESEND_API_KEY ||
    EPHEMERAL_DEV_SECRET
  return crypto
    .createHash('sha256')
    .update(`contact-challenge-v1:${rawSecret}`)
    .digest()
}

function hashValue(prefix: string, value: string): string {
  return crypto
    .createHmac('sha256', getChallengeSigningKey())
    .update(`${prefix}:${value}`)
    .digest('base64url')
    .slice(0, 24)
}

export function getClientIp(req: Request): string {
  const candidates = [
    req.headers.get('x-vercel-forwarded-for'),
    req.headers.get('cf-connecting-ip'),
    req.headers.get('x-real-ip'),
    req.headers.get('x-forwarded-for'),
  ]

  for (const header of candidates) {
    if (!header) continue
    const first = header.split(',')[0]?.trim()
    if (first && first.length <= 64) {
      return first
    }
  }
  return 'unknown'
}

function getAllowedHostnames(req: Request): Set<string> {
  const allowed = new Set<string>(PRODUCTION_ALLOWED_HOSTS)

  const envHostCandidates = [
    process.env.VERCEL_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
  ]

  for (const candidate of envHostCandidates) {
    const cleaned = candidate?.trim().toLowerCase()
    if (cleaned) {
      allowed.add(cleaned.replace(/^https?:\/\//, '').split('/')[0])
    }
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (siteUrl) {
    try {
      allowed.add(new URL(siteUrl).hostname.toLowerCase())
    } catch {
      // Ignore malformed env var
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    const requestHost = req.headers.get('host')?.split(':')[0]?.toLowerCase()
    if (requestHost) {
      allowed.add(requestHost)
    }
    allowed.add('localhost')
    allowed.add('127.0.0.1')
  }

  return allowed
}

export function verifyRequestOrigin(req: Request): boolean {
  const fetchSite = req.headers.get('sec-fetch-site')?.toLowerCase()
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'same-site' && fetchSite !== 'none') {
    return false
  }

  const allowedHosts = getAllowedHostnames(req)
  const origin = req.headers.get('origin')
  const referer = req.headers.get('referer')
  const sourceHeader = origin || referer

  if (!sourceHeader) {
    // Allow missing Origin/Referer only outside production (e.g., local curl testing)
    return process.env.NODE_ENV !== 'production'
  }

  try {
    const parsed = new URL(sourceHeader)
    const isProduction = process.env.NODE_ENV === 'production'
    const validProtocol = isProduction
      ? parsed.protocol === 'https:'
      : parsed.protocol === 'https:' || parsed.protocol === 'http:'
    if (!validProtocol) {
      return false
    }
    return allowedHosts.has(parsed.hostname.toLowerCase())
  } catch {
    return false
  }
}

export function createContactChallenge(ip: string) {
  const nonce = crypto.randomBytes(16).toString('base64url')
  const issuedAt = Date.now()
  const difficulty = CONTACT_LIMITS.powDifficultyBits
  const payload: ChallengePayload = {
    n: nonce,
    t: issuedAt,
    d: difficulty,
    i: hashValue('ip', ip),
  }

  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url',
  )
  const signature = crypto
    .createHmac('sha256', getChallengeSigningKey())
    .update(encodedPayload)
    .digest('base64url')

  return {
    token: `${encodedPayload}.${signature}`,
    nonce,
    difficulty,
    turnstileEnabled: Boolean(
      process.env.TURNSTILE_SECRET_KEY &&
        process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    ),
  }
}

function getUpstashCredentials(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim()
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim()

  if (!url || !token) return null
  return { url, token }
}

type UpstashCommandResult<T> = { ok: true; result: T } | { ok: false }

async function upstashCommand<T = unknown>(
  command: (string | number)[],
): Promise<UpstashCommandResult<T>> {
  const creds = getUpstashCredentials()
  if (!creds) return { ok: false }

  try {
    const res = await fetch(creds.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${creds.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
      cache: 'no-store',
      signal: AbortSignal.timeout(5_000),
    })
    if (!res.ok) return { ok: false }
    const data = (await res.json()) as { result: T }
    return { ok: true, result: data.result }
  } catch {
    return { ok: false }
  }
}

function pruneMemoryMaps(now: number) {
  if (memoryUsedNonces.size > MAX_MEMORY_ENTRIES) {
    for (const [key, exp] of memoryUsedNonces) {
      if (exp <= now) memoryUsedNonces.delete(key)
    }
  }
  if (memoryBuckets.size > MAX_MEMORY_ENTRIES) {
    const cutoff = now - 24 * 60 * 60 * 1000
    for (const [key, bucket] of memoryBuckets) {
      bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff)
      if (bucket.timestamps.length === 0) memoryBuckets.delete(key)
    }
  }
}

async function consumeNonceOnce(
  nonce: string,
  ttlMs: number,
): Promise<boolean> {
  const now = Date.now()
  pruneMemoryMaps(now)

  const redisKey = `contact:nonce:${nonce}`
  const redisRes = await upstashCommand<string | null>([
    'SET',
    redisKey,
    '1',
    'PX',
    ttlMs,
    'NX',
  ])
  if (redisRes.ok) {
    return redisRes.result === 'OK'
  }

  const existing = memoryUsedNonces.get(nonce)
  if (existing && existing > now) {
    return false
  }
  memoryUsedNonces.set(nonce, now + ttlMs)
  return true
}

export async function verifyContactChallenge(params: {
  token: unknown
  powSolution: unknown
  ip: string
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const { token, powSolution, ip } = params

  if (
    typeof token !== 'string' ||
    typeof powSolution !== 'string' ||
    powSolution.length === 0 ||
    powSolution.length > 32
  ) {
    return { ok: false, error: 'Security verification failed. Please reload and try again.' }
  }

  const parts = token.split('.')
  if (parts.length !== 2) {
    return { ok: false, error: 'Invalid security token.' }
  }

  const [encodedPayload, providedSig] = parts
  const expectedSig = crypto
    .createHmac('sha256', getChallengeSigningKey())
    .update(encodedPayload)
    .digest('base64url')

  const providedBuf = Buffer.from(providedSig, 'utf8')
  const expectedBuf = Buffer.from(expectedSig, 'utf8')
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { ok: false, error: 'Invalid security signature.' }
  }

  let payload: ChallengePayload
  try {
    payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as ChallengePayload
  } catch {
    return { ok: false, error: 'Malformed security token.' }
  }

  if (
    typeof payload.n !== 'string' ||
    typeof payload.t !== 'number' ||
    typeof payload.d !== 'number' ||
    typeof payload.i !== 'string'
  ) {
    return { ok: false, error: 'Invalid security payload.' }
  }

  const now = Date.now()
  const elapsed = now - payload.t

  if (elapsed < CONTACT_LIMITS.minFillTimeMs) {
    return {
      ok: false,
      error: 'Submission was too fast. Please wait a moment and try again.',
    }
  }

  if (elapsed > CONTACT_LIMITS.challengeTtlMs) {
    return {
      ok: false,
      error: 'Form session expired. Please try submitting again.',
    }
  }

  if (payload.i !== hashValue('ip', ip)) {
    return {
      ok: false,
      error: 'Session verification mismatch. Please refresh and try again.',
    }
  }

  const digest = crypto
    .createHash('sha256')
    .update(`${payload.n}:${powSolution}`)
    .digest()

  if (!hasLeadingZeroBits(digest, payload.d)) {
    return { ok: false, error: 'Anti-bot verification failed.' }
  }

  const remainingTtl = Math.max(1_000, CONTACT_LIMITS.challengeTtlMs - elapsed)
  const freshNonce = await consumeNonceOnce(payload.n, remainingTtl)
  if (!freshNonce) {
    return {
      ok: false,
      error: 'This submission was already processed. Please refresh to send another message.',
    }
  }

  return { ok: true }
}

async function incrementWindowCounter(
  key: string,
  limit: number,
  windowMs: number,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const now = Date.now()
  const windowSeconds = Math.ceil(windowMs / 1000)

  // Distributed rate limiting via Upstash Redis REST API if configured
  if (getUpstashCredentials()) {
    const countRes = await upstashCommand<number>(['INCR', key])
    if (countRes.ok && typeof countRes.result === 'number') {
      const count = countRes.result
      if (count === 1) {
        await upstashCommand(['EXPIRE', key, windowSeconds])
      }
      if (count > limit) {
        const ttlRes = await upstashCommand<number>(['TTL', key])
        return {
          allowed: false,
          retryAfterSeconds:
            ttlRes.ok && typeof ttlRes.result === 'number' && ttlRes.result > 0
              ? ttlRes.result
              : windowSeconds,
        }
      }
      return { allowed: true, retryAfterSeconds: 0 }
    }
  }

  // Fallback in-memory sliding-window limiter (protects warm serverless instances)
  pruneMemoryMaps(now)
  const bucket = memoryBuckets.get(key) ?? { timestamps: [] }
  const cutoff = now - windowMs
  bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff)

  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0]
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000),
    )
    memoryBuckets.set(key, bucket)
    return { allowed: false, retryAfterSeconds }
  }

  bucket.timestamps.push(now)
  memoryBuckets.set(key, bucket)
  return { allowed: true, retryAfterSeconds: 0 }
}

export async function checkChallengeRateLimit(
  ip: string,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const ipHash = hashValue('chal', ip)
  return incrementWindowCounter(
    `contact:rl:chal:${ipHash}`,
    30,
    10 * 60 * 1000,
  )
}

export async function checkAdminApiRateLimit(
  ip: string,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const ipHash = hashValue('admin', ip)
  return incrementWindowCounter(
    `admin:rl:api:${ipHash}`,
    30,
    10 * 60 * 1000,
  )
}

export async function checkContactRateLimits(params: {
  ip: string
  email: string
  message: string
}): Promise<{ allowed: true } | { allowed: false; retryAfterSeconds: number; reason: string }> {
  const ipHash = hashValue('ip', params.ip)
  const emailHash = hashValue('email', params.email.toLowerCase())
  const contentHash = hashValue(
    'dup',
    `${params.email.toLowerCase()}:${params.message.toLowerCase().replace(/\s+/g, ' ')}`,
  )

  const checks: Array<{
    key: string
    limit: number
    windowMs: number
    reason: string
  }> = [
    // Duplicate message dedup (same email + same message within 30m)
    {
      key: `contact:dup:${contentHash}`,
      limit: 1,
      windowMs: 30 * 60 * 1000,
      reason: 'duplicate',
    },
    // Per-IP burst limit: max 3 submissions / 10 minutes
    {
      key: `contact:rl:ip10m:${ipHash}`,
      limit: 3,
      windowMs: 10 * 60 * 1000,
      reason: 'ip_burst',
    },
    // Per-IP daily limit: max 5 submissions / 24 hours
    {
      key: `contact:rl:ip24h:${ipHash}`,
      limit: 5,
      windowMs: 24 * 60 * 60 * 1000,
      reason: 'ip_daily',
    },
    // Per-email hourly limit: max 3 submissions / hour
    {
      key: `contact:rl:email1h:${emailHash}`,
      limit: 3,
      windowMs: 60 * 60 * 1000,
      reason: 'email_hourly',
    },
    // Global hourly circuit breaker: max 15 emails / hour
    {
      key: 'contact:rl:global1h',
      limit: 15,
      windowMs: 60 * 60 * 1000,
      reason: 'global_hourly',
    },
    // Global daily circuit breaker: max 40 emails / 24 hours (protects Resend 100/day free quota)
    {
      key: 'contact:rl:global24h',
      limit: 40,
      windowMs: 24 * 60 * 60 * 1000,
      reason: 'global_daily',
    },
  ]

  for (const check of checks) {
    const result = await incrementWindowCounter(
      check.key,
      check.limit,
      check.windowMs,
    )
    if (!result.allowed) {
      return {
        allowed: false,
        retryAfterSeconds: result.retryAfterSeconds,
        reason: check.reason,
      }
    }
  }

  return { allowed: true }
}

interface TurnstileVerifyResponse {
  success: boolean
  hostname?: string
  'error-codes'?: string[]
}

export async function verifyTurnstileToken(params: {
  token: unknown
  ip: string
  req: Request
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  if (!secretKey || !siteKey) {
    if (secretKey || siteKey) {
      console.warn(
        'Turnstile partially configured: set both NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY to enable.',
      )
    }
    // Turnstile not yet configured; fallback layers (HMAC challenge + PoW + Honeypot + Rate limit) remain active
    return { ok: true }
  }

  if (typeof params.token !== 'string' || params.token.trim().length === 0) {
    return {
      ok: false,
      error: 'Please complete the human verification challenge.',
    }
  }

  try {
    const body = new URLSearchParams({
      secret: secretKey,
      response: params.token.trim(),
    })
    if (params.ip && params.ip !== 'unknown') {
      body.set('remoteip', params.ip)
    }

    const res = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        cache: 'no-store',
        signal: AbortSignal.timeout(8_000),
      },
    )

    if (!res.ok) {
      return {
        ok: false,
        error: 'Verification service temporarily unavailable. Please try again.',
      }
    }

    const data = (await res.json()) as TurnstileVerifyResponse
    if (!data.success) {
      return {
        ok: false,
        error: 'Human verification failed. Please try again.',
      }
    }

    if (process.env.NODE_ENV === 'production' && data.hostname) {
      const allowedHosts = getAllowedHostnames(params.req)
      if (!allowedHosts.has(data.hostname.toLowerCase())) {
        return {
          ok: false,
          error: 'Verification hostname mismatch.',
        }
      }
    }

    return { ok: true }
  } catch {
    return {
      ok: false,
      error: 'Could not verify captcha. Please try again.',
    }
  }
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function saveContactMessageToFirestore(
  data: SanitizedContactPayload,
): Promise<boolean> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY

  if (
    !projectId ||
    projectId === 'your-project-id' ||
    !apiKey ||
    apiKey === 'your-api-key'
  ) {
    return false
  }

  const docId = crypto.randomBytes(15).toString('base64url')
  const docPath = `projects/${projectId}/databases/(default)/documents/client_messages/${docId}`
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:commit?key=${encodeURIComponent(apiKey)}`

  const res = await fetch(commitUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [
        {
          update: {
            name: docPath,
            fields: {
              name: { stringValue: data.name },
              email: { stringValue: data.email },
              subject: { stringValue: data.subject },
              message: { stringValue: data.message },
            },
          },
          currentDocument: { exists: false },
          updateTransforms: [
            {
              fieldPath: 'createdAt',
              setToServerValue: 'REQUEST_TIME',
            },
          ],
        },
      ],
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8_000),
  })

  if (!res.ok) {
    console.error('Firestore contact write failed:', res.status)
    return false
  }

  return true
}
