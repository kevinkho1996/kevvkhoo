export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 3000,
  maxPayloadBytes: 12_000,
  maxUrlsInMessage: 2,
  powDifficultyBits: 13,
  minFillTimeMs: 2_500,
  challengeTtlMs: 30 * 60 * 1000,
} as const

export interface SanitizedContactPayload {
  name: string
  email: string
  subject: string
  message: string
}

export type ContactValidationErrorCode =
  | 'REQUIRED_FIELDS'
  | 'INVALID_NAME'
  | 'INVALID_EMAIL'
  | 'INVALID_SUBJECT'
  | 'INVALID_MESSAGE'
  | 'SPAM_CONTENT'

export type ContactValidationResult =
  | { ok: true; data: SanitizedContactPayload }
  | { ok: false; code: ContactValidationErrorCode; error: string }

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/

const URL_REGEX = /(?:https?:\/\/|www\.)[^\s]+/gi
const SPAM_MARKUP_REGEX = /<\s*a\s+href\s*=|\[url\s*=|\[link\s*=/i
const REPEATED_CHAR_REGEX = /(.)\1{14,}/

function stripControlChars(value: string, allowNewlines: boolean): string {
  let out = ''
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code === 0x7f) continue
    if (code < 0x20) {
      if (allowNewlines && (code === 0x09 || code === 0x0a || code === 0x0d)) {
        out += value[i]
      } else if (!allowNewlines) {
        out += ' '
      }
      continue
    }
    out += value[i]
  }
  return out.trim()
}

export function validateContactInput(input: {
  name?: unknown
  email?: unknown
  subject?: unknown
  message?: unknown
}): ContactValidationResult {
  if (
    typeof input.name !== 'string' ||
    typeof input.email !== 'string' ||
    typeof input.message !== 'string' ||
    (input.subject !== undefined && typeof input.subject !== 'string')
  ) {
    return {
      ok: false,
      code: 'REQUIRED_FIELDS',
      error: 'Please fill in all required fields.',
    }
  }

  const name = stripControlChars(input.name, false).replace(/\s+/g, ' ')
  const email = stripControlChars(input.email, false).toLowerCase()
  const rawSubject = typeof input.subject === 'string' ? input.subject : ''
  const subject = stripControlChars(rawSubject, false).replace(/\s+/g, ' ')
  const message = stripControlChars(input.message, true)

  if (!name || !email || !message) {
    return {
      ok: false,
      code: 'REQUIRED_FIELDS',
      error: 'Please fill in all required fields.',
    }
  }

  if (
    name.length < CONTACT_LIMITS.nameMin ||
    name.length > CONTACT_LIMITS.nameMax ||
    URL_REGEX.test(name)
  ) {
    URL_REGEX.lastIndex = 0
    return {
      ok: false,
      code: 'INVALID_NAME',
      error: 'Please enter a valid name (2–100 characters).',
    }
  }
  URL_REGEX.lastIndex = 0

  if (
    email.length > CONTACT_LIMITS.emailMax ||
    !EMAIL_REGEX.test(email) ||
    /[\r\n,;<>]/.test(email)
  ) {
    return {
      ok: false,
      code: 'INVALID_EMAIL',
      error: 'Please enter a valid email address.',
    }
  }

  if (subject.length > CONTACT_LIMITS.subjectMax) {
    return {
      ok: false,
      code: 'INVALID_SUBJECT',
      error: `Subject must be under ${CONTACT_LIMITS.subjectMax} characters.`,
    }
  }

  if (
    message.length < CONTACT_LIMITS.messageMin ||
    message.length > CONTACT_LIMITS.messageMax
  ) {
    return {
      ok: false,
      code: 'INVALID_MESSAGE',
      error: `Message must be between ${CONTACT_LIMITS.messageMin} and ${CONTACT_LIMITS.messageMax} characters.`,
    }
  }

  const urlMatches = message.match(URL_REGEX) ?? []
  const subjectUrlMatches = subject.match(URL_REGEX) ?? []
  if (
    urlMatches.length + subjectUrlMatches.length >
      CONTACT_LIMITS.maxUrlsInMessage ||
    SPAM_MARKUP_REGEX.test(message) ||
    REPEATED_CHAR_REGEX.test(message)
  ) {
    return {
      ok: false,
      code: 'SPAM_CONTENT',
      error: 'Your message was flagged by our spam filter.',
    }
  }

  return {
    ok: true,
    data: { name, email, subject, message },
  }
}

// Pure-JS SHA-256 for browser-compatible Proof-of-Work (works even without HTTPS/crypto.subtle)
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
])

function sha256Bytes(asciiInput: string): Uint8Array {
  const bytes = new TextEncoder().encode(asciiInput)
  const bitLen = bytes.length * 8
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64
  const padded = new Uint8Array(paddedLen)
  padded.set(bytes)
  padded[bytes.length] = 0x80

  const view = new DataView(padded.buffer)
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false)
  view.setUint32(paddedLen - 4, bitLen >>> 0, false)

  let h0 = 0x6a09e667
  let h1 = 0xbb67ae85
  let h2 = 0x3c6ef372
  let h3 = 0xa54ff53a
  let h4 = 0x510e527f
  let h5 = 0x9b05688c
  let h6 = 0x1f83d9ab
  let h7 = 0x5be0cd19

  const w = new Uint32Array(64)

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false)
    }
    for (let i = 16; i < 64; i++) {
      const s0 =
        ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^
        ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^
        (w[i - 15] >>> 3)
      const s1 =
        ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^
        ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^
        (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0
    }

    let a = h0
    let b = h1
    let c = h2
    let d = h3
    let e = h4
    let f = h5
    let g = h6
    let h = h7

    for (let i = 0; i < 64; i++) {
      const S1 =
        ((e >>> 6) | (e << 26)) ^
        ((e >>> 11) | (e << 21)) ^
        ((e >>> 25) | (e << 7))
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0
      const S0 =
        ((a >>> 2) | (a << 30)) ^
        ((a >>> 13) | (a << 19)) ^
        ((a >>> 22) | (a << 10))
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (S0 + maj) >>> 0

      h = g
      g = f
      f = e
      e = (d + temp1) >>> 0
      d = c
      c = b
      b = a
      a = (temp1 + temp2) >>> 0
    }

    h0 = (h0 + a) >>> 0
    h1 = (h1 + b) >>> 0
    h2 = (h2 + c) >>> 0
    h3 = (h3 + d) >>> 0
    h4 = (h4 + e) >>> 0
    h5 = (h5 + f) >>> 0
    h6 = (h6 + g) >>> 0
    h7 = (h7 + h) >>> 0
  }

  const out = new Uint8Array(32)
  const outView = new DataView(out.buffer)
  outView.setUint32(0, h0, false)
  outView.setUint32(4, h1, false)
  outView.setUint32(8, h2, false)
  outView.setUint32(12, h3, false)
  outView.setUint32(16, h4, false)
  outView.setUint32(20, h5, false)
  outView.setUint32(24, h6, false)
  outView.setUint32(28, h7, false)
  return out
}

export function hasLeadingZeroBits(
  digest: Uint8Array,
  bits: number,
): boolean {
  const fullBytes = Math.floor(bits / 8)
  const remainingBits = bits % 8

  for (let i = 0; i < fullBytes; i++) {
    if (digest[i] !== 0) return false
  }
  if (remainingBits > 0) {
    const mask = (0xff << (8 - remainingBits)) & 0xff
    if ((digest[fullBytes] & mask) !== 0) return false
  }
  return true
}

export async function solveContactProofOfWork(
  nonce: string,
  difficultyBits: number,
): Promise<string> {
  const safeBits = Math.min(Math.max(difficultyBits, 1), 20)
  const maxAttempts = 2_000_000
  const batchSize = 2_048

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const candidate = attempt.toString(36)
    const digest = sha256Bytes(`${nonce}:${candidate}`)
    if (hasLeadingZeroBits(digest, safeBits)) {
      return candidate
    }
    if (attempt > 0 && attempt % batchSize === 0) {
      // Yield to the main thread so the UI stays responsive on mobile devices
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
    }
  }

  throw new Error('Failed to solve anti-spam challenge')
}
