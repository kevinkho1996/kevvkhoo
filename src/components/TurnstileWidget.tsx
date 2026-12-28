'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from 'next-themes'

interface TurnstileRenderOptions {
  sitekey: string
  theme?: 'light' | 'dark' | 'auto'
  size?: 'normal' | 'flexible' | 'compact'
  callback?: (_token: string) => void
  'expired-callback'?: () => void
  'error-callback'?: () => void
}

interface TurnstileApi {
  render: (
    _container: HTMLElement,
    _options: TurnstileRenderOptions,
  ) => string
  reset: (_widgetId?: string) => void
  remove: (_widgetId?: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const TURNSTILE_SCRIPT_ID = 'cf-turnstile-script'
const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

interface TurnstileWidgetProps {
  siteKey: string
  resetKey: number
  onVerify: (_token: string) => void
  onExpire: () => void
  onError?: () => void
  onReady?: () => void
}

export function TurnstileWidget({
  siteKey,
  resetKey,
  onVerify,
  onExpire,
  onError,
  onReady,
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const widgetIdRef = useRef<string | null>(null)
  const callbacksRef = useRef({ onVerify, onExpire, onError, onReady })
  const { resolvedTheme } = useTheme()

  callbacksRef.current = { onVerify, onExpire, onError, onReady }

  useEffect(() => {
    if (!siteKey) return
    let cancelled = false

    const renderWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return

      if (widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {
          // Ignore cleanup errors if already unmounted
        }
        widgetIdRef.current = null
      }

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: resolvedTheme === 'dark' ? 'dark' : 'light',
        size: 'flexible',
        callback: (token) => callbacksRef.current.onVerify(token),
        'expired-callback': () => callbacksRef.current.onExpire(),
        'error-callback': () => {
          callbacksRef.current.onExpire()
          callbacksRef.current.onError?.()
        },
      })
      callbacksRef.current.onReady?.()
    }

    if (window.turnstile) {
      renderWidget()
    } else {
      let script = document.getElementById(
        TURNSTILE_SCRIPT_ID,
      ) as HTMLScriptElement | null
      if (!script) {
        script = document.createElement('script')
        script.id = TURNSTILE_SCRIPT_ID
        script.src = TURNSTILE_SCRIPT_SRC
        script.async = true
        script.defer = true
        document.head.appendChild(script)
      }

      const onLoad = () => renderWidget()
      const onScriptError = () => {
        if (!cancelled) {
          callbacksRef.current.onError?.()
        }
      }
      script.addEventListener('load', onLoad)
      script.addEventListener('error', onScriptError)

      return () => {
        cancelled = true
        script?.removeEventListener('load', onLoad)
        script?.removeEventListener('error', onScriptError)
        if (widgetIdRef.current && window.turnstile) {
          try {
            window.turnstile.remove(widgetIdRef.current)
          } catch {
            // Ignore cleanup errors
          }
          widgetIdRef.current = null
        }
      }
    }

    return () => {
      cancelled = true
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {
          // Ignore cleanup errors
        }
        widgetIdRef.current = null
      }
    }
  }, [siteKey, resolvedTheme])

  useEffect(() => {
    if (resetKey === 0) return
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current)
      } catch {
        // Ignore reset errors
      }
    }
  }, [resetKey])

  if (!siteKey) return null

  return <div ref={containerRef} className="min-h-[65px] w-full" />
}
