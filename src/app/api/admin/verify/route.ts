import { NextResponse } from 'next/server'
import {
  extractBearerToken,
  NO_STORE_HEADERS,
  verifyAdminIdToken,
} from '@/lib/admin-auth'
import {
  checkAdminApiRateLimit,
  getClientIp,
  verifyRequestOrigin,
} from '@/lib/contact-security'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json(
      { authorized: false, error: 'Forbidden' },
      { status: 403, headers: NO_STORE_HEADERS },
    )
  }

  const ip = getClientIp(request)
  const rl = await checkAdminApiRateLimit(ip)
  if (!rl.allowed) {
    return NextResponse.json(
      { authorized: false, error: 'Too many requests' },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(rl.retryAfterSeconds),
        },
      },
    )
  }

  const idToken = extractBearerToken(request)
  if (!idToken) {
    return NextResponse.json(
      { authorized: false, error: 'Unauthorized' },
      { status: 401, headers: NO_STORE_HEADERS },
    )
  }

  const isAdmin = await verifyAdminIdToken(idToken)
  if (!isAdmin) {
    return NextResponse.json(
      { authorized: false, error: 'Forbidden' },
      { status: 403, headers: NO_STORE_HEADERS },
    )
  }

  return NextResponse.json({ authorized: true }, { headers: NO_STORE_HEADERS })
}
