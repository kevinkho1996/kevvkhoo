'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

export default function AnalyticsTracker() {
  const pathname = usePathname()
  const initializedRef = useRef(false)

  useEffect(() => {
    if (!pathname) return

    let cancelled = false
    let fired = false

    const trackPageView = async () => {
      if (fired || cancelled) return
      fired = true
      initializedRef.current = true
      try {
        const [{ getFirebaseAnalytics }, { logEvent }] = await Promise.all([
          import('@/lib/firebase-analytics'),
          import('firebase/analytics'),
        ])
        if (cancelled) return
        const analytics = await getFirebaseAnalytics()
        if (analytics && !cancelled) {
          logEvent(analytics, 'page_view', {
            page_path: pathname,
          })
        }
      } catch {
        // Ignore analytics initialization errors
      }
    }

    // Subsequent client-side route navigations log immediately
    if (initializedRef.current) {
      void trackPageView()
      return () => {
        cancelled = true
      }
    }

    // On initial page load, defer Firebase Analytics until first interaction or idle fallback
    // so gtag.js never competes with LCP or main-thread hydration
    const events: (keyof WindowEventMap)[] = [
      'pointerdown',
      'keydown',
      'scroll',
      'touchstart',
    ]
    const onFirstInteraction = () => {
      void trackPageView()
    }
    for (const evt of events) {
      window.addEventListener(evt, onFirstInteraction, {
        once: true,
        passive: true,
      })
    }

    const fallbackTimer = window.setTimeout(() => {
      void trackPageView()
    }, 5000)

    return () => {
      cancelled = true
      window.clearTimeout(fallbackTimer)
      for (const evt of events) {
        window.removeEventListener(evt, onFirstInteraction)
      }
    }
  }, [pathname])

  return null
}
