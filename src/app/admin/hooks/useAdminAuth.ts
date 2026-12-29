import { useState, useEffect, useCallback } from 'react'
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth'
import { auth, googleProvider } from '@/lib/firebase'

async function verifyAdminSession(user: User): Promise<boolean> {
  if (!user.emailVerified) return false
  try {
    const idToken = await user.getIdToken()
    const res = await fetch('/api/admin/verify', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
      cache: 'no-store',
    })
    return res.ok
  } catch {
    return false
  }
}

export function useAdminAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        if (active) {
          setUser(null)
          setLoading(false)
        }
        return
      }

      setLoading(true)
      void verifyAdminSession(currentUser).then(async (authorized) => {
        if (!active) return
        if (authorized) {
          setUser(currentUser)
          setError(null)
        } else {
          setError(
            'Unauthorized access. This account is not permitted to access the admin panel.',
          )
          await signOut(auth)
          if (active) {
            setUser(null)
          }
        }
        if (active) {
          setLoading(false)
        }
      })
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const loginWithGoogle = useCallback(async () => {
    setError(null)
    try {
      if (auth.currentUser) {
        throw new Error('Session still active. Please refresh or logout first.')
      }
      const result = await signInWithPopup(auth, googleProvider)
      const authorized = await verifyAdminSession(result.user)
      if (!authorized) {
        await signOut(auth)
        throw new Error('Unauthorized Account')
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : ''
      const errorMsg =
        message === 'Unauthorized Account'
          ? 'Unauthorized Account: Please sign in with an authorized admin account.'
          : message.includes('Session still active')
            ? message
            : 'Authentication failed. Please try again.'
      setError(errorMsg)
    }
  }, [])

  const logout = useCallback(async () => {
    await signOut(auth)
    setError(null)
  }, [])

  return { user, loading, error, loginWithGoogle, logout }
}
