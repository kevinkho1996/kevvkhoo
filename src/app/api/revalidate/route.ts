import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'

const ALLOWED_PATHS = new Set(['/', '/projects'])

interface FirebaseLookupUser {
  email?: string
  emailVerified?: boolean
}

interface FirebaseLookupResponse {
  users?: FirebaseLookupUser[]
}

async function verifyAdminIdToken(idToken: string): Promise<boolean> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL

  if (!apiKey || apiKey === 'your-api-key' || !adminEmail) {
    return false
  }

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
      cache: 'no-store',
    },
  )

  if (!res.ok) {
    return false
  }

  const data = (await res.json()) as FirebaseLookupResponse
  const user = data.users?.[0]

  return Boolean(
    user?.email &&
      user.emailVerified === true &&
      user.email.toLowerCase() === adminEmail.toLowerCase(),
  )
}

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization')
    const idToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : ''

    if (!idToken) {
      return NextResponse.json(
        { revalidated: false, error: 'Unauthorized' },
        { status: 401 },
      )
    }

    const isAdmin = await verifyAdminIdToken(idToken)
    if (!isAdmin) {
      return NextResponse.json(
        { revalidated: false, error: 'Forbidden' },
        { status: 403 },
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

    return NextResponse.json({
      revalidated: true,
      paths: pathsToRevalidate,
      now: Date.now(),
    })
  } catch (error) {
    console.error('Error revalidating portfolio paths:', error)
    return NextResponse.json(
      { revalidated: false, error: 'Internal Server Error' },
      { status: 500 },
    )
  }
}
