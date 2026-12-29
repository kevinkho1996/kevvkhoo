import { NextResponse } from 'next/server'
import {
  CONTACT_LIMITS,
  validateContactInput,
} from '@/lib/contact-validation'
import {
  checkChallengeRateLimit,
  checkContactRateLimits,
  createContactChallenge,
  escapeHtml,
  getClientIp,
  saveContactMessageToFirestore,
  verifyContactChallenge,
  verifyRequestOrigin,
  verifyTurnstileToken,
} from '@/lib/contact-security'

export const dynamic = 'force-dynamic'

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
} as const

export async function GET(req: Request) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json(
      { success: false, code: 'FORBIDDEN_ORIGIN', error: 'Forbidden' },
      { status: 403, headers: NO_STORE_HEADERS },
    )
  }

  const ip = getClientIp(req)
  const rl = await checkChallengeRateLimit(ip)
  if (!rl.allowed) {
    return NextResponse.json(
      {
        success: false,
        code: 'RATE_LIMITED',
        error: 'Too many requests. Please try again later.',
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(rl.retryAfterSeconds),
        },
      },
    )
  }

  const challenge = createContactChallenge(ip)
  return NextResponse.json(challenge, { headers: NO_STORE_HEADERS })
}

export async function POST(req: Request) {
  try {
    // 1. Strict Content-Type & payload size limit (blocks oversized JSON / form-encoded CSRF)
    const contentType = req.headers.get('content-type')?.toLowerCase() ?? ''
    if (!contentType.includes('application/json')) {
      return NextResponse.json(
        { success: false, code: 'INVALID_CONTENT_TYPE', error: 'Unsupported Media Type' },
        { status: 415, headers: NO_STORE_HEADERS },
      )
    }

    const contentLengthHeader = req.headers.get('content-length')
    if (
      contentLengthHeader &&
      Number.parseInt(contentLengthHeader, 10) > CONTACT_LIMITS.maxPayloadBytes
    ) {
      return NextResponse.json(
        { success: false, code: 'PAYLOAD_TOO_LARGE', error: 'Payload too large' },
        { status: 413, headers: NO_STORE_HEADERS },
      )
    }

    // 2. Origin / Referer / Fetch Metadata check
    if (!verifyRequestOrigin(req)) {
      return NextResponse.json(
        { success: false, code: 'FORBIDDEN_ORIGIN', error: 'Forbidden' },
        { status: 403, headers: NO_STORE_HEADERS },
      )
    }

    const rawBody = await req.text()
    if (Buffer.byteLength(rawBody, 'utf8') > CONTACT_LIMITS.maxPayloadBytes) {
      return NextResponse.json(
        { success: false, code: 'PAYLOAD_TOO_LARGE', error: 'Payload too large' },
        { status: 413, headers: NO_STORE_HEADERS },
      )
    }

    let body: Record<string, unknown>
    try {
      const parsed: unknown = JSON.parse(rawBody)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return NextResponse.json(
          { success: false, code: 'INVALID_JSON', error: 'Invalid request body' },
          { status: 400, headers: NO_STORE_HEADERS },
        )
      }
      body = parsed as Record<string, unknown>
    } catch {
      return NextResponse.json(
        { success: false, code: 'INVALID_JSON', error: 'Invalid JSON payload' },
        { status: 400, headers: NO_STORE_HEADERS },
      )
    }

    // 3. Honeypot trap: silently succeed without saving or sending email so bots don't adapt
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS })
    }

    // 4. Strict input validation, sanitization & spam content heuristics
    const validation = validateContactInput({
      name: body.name,
      email: body.email,
      subject: body.subject,
      message: body.message,
    })

    if (!validation.ok) {
      return NextResponse.json(
        { success: false, code: validation.code, error: validation.error },
        { status: 400, headers: NO_STORE_HEADERS },
      )
    }

    const ip = getClientIp(req)

    // 5. Cryptographic time-bound HMAC challenge + SHA-256 Proof-of-Work + single-use nonce
    const challengeCheck = await verifyContactChallenge({
      token: body.challengeToken,
      powSolution: body.powSolution,
      ip,
    })

    if (!challengeCheck.ok) {
      return NextResponse.json(
        {
          success: false,
          code: 'CHALLENGE_FAILED',
          error: challengeCheck.error,
        },
        { status: 403, headers: NO_STORE_HEADERS },
      )
    }

    // 6. Cloudflare Turnstile verification (enforced when env keys are configured)
    const turnstileCheck = await verifyTurnstileToken({
      token: body.turnstileToken,
      ip,
      req,
    })

    if (!turnstileCheck.ok) {
      return NextResponse.json(
        {
          success: false,
          code: 'CAPTCHA_FAILED',
          error: turnstileCheck.error,
        },
        { status: 403, headers: NO_STORE_HEADERS },
      )
    }

    // 7. Multi-tier rate limiting (per-IP, per-email, duplicate dedup, global Resend quota circuit breaker)
    const rateLimit = await checkContactRateLimits({
      ip,
      email: validation.data.email,
      message: validation.data.message,
    })

    if (!rateLimit.allowed) {
      const code =
        rateLimit.reason === 'duplicate' ? 'DUPLICATE_MESSAGE' : 'RATE_LIMITED'
      const message =
        rateLimit.reason === 'duplicate'
          ? 'This message was already sent recently.'
          : 'Too many messages sent. Please wait before trying again.'

      return NextResponse.json(
        { success: false, code, error: message },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            'Retry-After': String(rateLimit.retryAfterSeconds),
          },
        },
      )
    }

    const { name, email, subject, message } = validation.data

    // 8. Persist validated message to Firestore server-side (only after all anti-spam checks pass)
    const savedToFirestore = await saveContactMessageToFirestore(
      validation.data,
    )

    // 9. Send sanitized HTML email notification via Resend
    const recipientEmail =
      process.env.CONTACT_RECIPIENT_EMAIL ||
      process.env.ADMIN_EMAIL ||
      process.env.NEXT_PUBLIC_ADMIN_EMAIL
    const resendApiKey = process.env.RESEND_API_KEY

    let emailSent = false
    if (resendApiKey && recipientEmail) {
      const safeName = escapeHtml(name)
      const safeEmail = escapeHtml(email)
      const safeSubject = escapeHtml(subject || 'N/A')
      const safeMessage = escapeHtml(message)
      const plainSubject = (subject || 'No Subject').replace(/[\r\n]+/g, ' ').trim()

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
          from: 'Portfolio <onboarding@resend.dev>',
          to: [recipientEmail],
          reply_to: email,
          subject: `📬 New Portfolio Message: ${plainSubject}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
              <h2 style="color: #4f46e5; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px;">New Message Received</h2>
              <div style="margin: 20px 0;">
                <p><strong>From:</strong> ${safeName}</p>
                <p><strong>Email:</strong> ${safeEmail}</p>
                <p><strong>Subject:</strong> ${safeSubject}</p>
              </div>
              <div style="background: #f9fafb; padding: 20px; border-radius: 8px; border-left: 4px solid #4f46e5;">
                <p style="margin: 0; white-space: pre-wrap; line-height: 1.6;">${safeMessage}</p>
              </div>
              <p style="font-size: 12px; color: #6b7280; margin-top: 30px; text-align: center;">
                This message was sent from your portfolio website contact form.
              </p>
            </div>
          `,
        }),
      })

      if (res.ok) {
        emailSent = true
      } else {
        console.error('Resend API error status:', res.status)
      }
    }

    if (!savedToFirestore && !emailSent) {
      return NextResponse.json(
        {
          success: false,
          code: 'DELIVERY_FAILED',
          error: 'Failed to deliver message. Please try again later.',
        },
        { status: 500, headers: NO_STORE_HEADERS },
      )
    }

    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS })
  } catch (error) {
    console.error('Contact API Internal Error:', error)
    return NextResponse.json(
      { success: false, code: 'INTERNAL_ERROR', error: 'Internal Server Error' },
      { status: 500, headers: NO_STORE_HEADERS },
    )
  }
}
