import type { Analytics } from 'firebase/analytics'
import { app, hasValidFirebaseConfig } from './firebase-app'

let analyticsPromise: Promise<Analytics | undefined> | null = null

export function getFirebaseAnalytics(): Promise<Analytics | undefined> {
  if (typeof window === 'undefined' || !hasValidFirebaseConfig) {
    return Promise.resolve(undefined)
  }

  if (!analyticsPromise) {
    analyticsPromise = import('firebase/analytics')
      .then(async ({ getAnalytics, isSupported }) => {
        const supported = await isSupported()
        return supported ? getAnalytics(app) : undefined
      })
      .catch(() => undefined)
  }

  return analyticsPromise
}
