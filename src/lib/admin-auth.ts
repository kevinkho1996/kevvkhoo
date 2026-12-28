const JWT_FORMAT_REGEX = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/
const MAX_ID_TOKEN_LENGTH = 4096

interface FirebaseLookupUser {
  email?: string
  emailVerified?: boolean
  disabled?: boolean
}

interface FirebaseLookupResponse {
  users?: FirebaseLookupUser[]
}

export const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
} as const

export function extractBearerToken(request: Request): string {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return ''
  }
  const token = authHeader.slice('Bearer '.length).trim()
  if (
    !token ||
    token.length > MAX_ID_TOKEN_LENGTH ||
    !JWT_FORMAT_REGEX.test(token)
  ) {
    return ''
  }
  return token
}

export async function verifyAdminIdToken(idToken: string): Promise<boolean> {
  if (
    !idToken ||
    idToken.length > MAX_ID_TOKEN_LENGTH ||
    !JWT_FORMAT_REGEX.test(idToken)
  ) {
    return false
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  const adminEmail = (
    process.env.ADMIN_EMAIL ||
    process.env.NEXT_PUBLIC_ADMIN_EMAIL ||
    ''
  )
    .trim()
    .toLowerCase()

  if (!apiKey || apiKey === 'your-api-key' || !adminEmail) {
    return false
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        cache: 'no-store',
        signal: AbortSignal.timeout(8_000),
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
        user.disabled !== true &&
        user.email.toLowerCase() === adminEmail,
    )
  } catch {
    return false
  }
}
