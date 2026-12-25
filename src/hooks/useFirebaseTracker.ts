'use client'

import { useCallback } from 'react'

export const useFirebaseTracker = () => {
  const trackEvent = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (eventName: string, eventParams?: Record<string, any>) => {
      void Promise.all([
        import('@/lib/firebase-analytics'),
        import('firebase/analytics'),
      ]).then(async ([{ getFirebaseAnalytics }, { logEvent }]) => {
        const analytics = await getFirebaseAnalytics()
        if (analytics) {
          logEvent(analytics, eventName, eventParams)
        }
      })
    },
    [],
  )

  const trackButtonClick = useCallback(
    (buttonName: string) => {
      trackEvent('button_click', { button_name: buttonName })
    },
    [trackEvent],
  )

  return { trackEvent, trackButtonClick }
}
