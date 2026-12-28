import { revalidatePath } from 'next/cache'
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

const ALLOWED_PATHS = new Set(['/', '/projects'])

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type')?.toLowerCase() ?? ''
    if (!contentType.includes('application/json')) {
      return NextResponse.json(
        { revalidated: false, error: 'Unsupported Media Type' },
        { status: 415, headers: NO_STORE_HEADERS },
      )
    }

    if (!verifyRequestOrigin(request)) {
      return NextResponse.json(
        { revalidated: false, error: 'Forbidden' },
        { status: 403, headers: NO_STORE_HEADERS },
      )
    }

    const ip = getClientIp(request)
    const rl = await checkAdminApiRateLimit(ip)
    if (!rl.allowed) {
      return NextResponse.json(
        { revalidated: false, error: 'Too many requests' },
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
        { revalidated: false, error: 'Unauthorized' },
        { status: 401, headers: NO_STORE_HEADERS },
      )
    }

    const isAdmin = await verifyAdminIdToken(idToken)
    if (!isAdmin) {
      return NextResponse.json(
        { revalidated: false, error: 'Forbidden' },
        { status: 403, headers: NO_STORE_HEADERS },
      )
    }

    let requestedPaths: unknown
    try {
      const body = (await request.json()) as { paths?: unknown }
      requestedPaths = body?.paths
    } catch {
      requestedPaths = undefined
    }

    const paths = Array.isArray(requestedPaths)
      ? Array.from(
          new Set(
            requestedPaths.filter(
              (p): p is string => typeof p === 'string' && ALLOWED_PATHS.has(p),
            ),
          ),
        )
      : ['/']

    const pathsToRevalidate = paths.length > 0 ? paths : ['/']

    for (const path of pathsToRevalidate) {
      revalidatePath(path)
    }

    return NextResponse.json(
      {
        revalidated: true,
        paths: pathsToRevalidate,
        now: Date.now(),
      },
      { headers: NO_STORE_HEADERS },
    )
  } catch (error) {
    console.error('Error revalidating portfolio paths:', error)
    return NextResponse.json(
      { revalidated: false, error: 'Internal Server Error' },
      { status: 500, headers: NO_STORE_HEADERS },
    )
  }
}
