'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface TypewriterTextProps {
  text: string
  /** Optional fallback accessible text (useful when sequenced text starts empty before its turn) */
  accessibleText?: string
  /** Optional list of candidate strings used to reserve stable height (prevents layout shift) */
  reserveTexts?: readonly string[]
  /** Average ms per character when typing */
  typeSpeed?: number
  /** Total duration (ms) for eased backspace deletion */
  deleteDuration?: number
  /** Show blinking cursor after text */
  showCursor?: boolean
  /** Fired once typing or deleting finishes reaching the current `text` */
  onComplete?: () => void
  className?: string
  cursorClassName?: string
}

function getCommonPrefixLength(a: string, b: string): number {
  const max = Math.min(a.length, b.length)
  let i = 0
  while (i < max && a[i] === b[i]) {
    i++
  }
  return i
}

// Gentle ease-in-out curve for silky backspace motion across 60/120Hz displays
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export default function TypewriterText({
  text,
  accessibleText,
  reserveTexts,
  typeSpeed = 32,
  deleteDuration = 420,
  showCursor = true,
  onComplete,
  className,
  cursorClassName,
}: TypewriterTextProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null)
  const [isInView, setIsInView] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  const [displayed, setDisplayed] = useState<string>('')
  const displayedRef = useRef<string>('')
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (isInView) return
    const el = containerRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [isInView])

  const updateDisplayed = (next: string) => {
    if (displayedRef.current === next) return
    displayedRef.current = next
    setDisplayed(next)
  }

  useEffect(() => {
    if (prefersReducedMotion) {
      updateDisplayed(accessibleText ?? text)
      return
    }

    if (!isInView) return

    const startText = displayedRef.current

    // Already at target: avoid firing onComplete when idling on initial empty string
    if (startText === text) {
      if (text !== '') {
        onCompleteRef.current?.()
      }
      return
    }

    let rafId = 0
    let cancelled = false

    const prefixLen = getCommonPrefixLength(startText, text)
    const charsToDelete = startText.length - prefixLen
    const hasDeletePhase = charsToDelete > 0
    const hasTypePhase = text.length > prefixLen

    // Scale delete duration slightly with character count so short & long strings both feel silky
    const actualDeleteDuration = Math.min(
      deleteDuration,
      Math.max(180, charsToDelete * 16),
    )
    const pauseBetweenPhases = hasDeletePhase && hasTypePhase ? 110 : 0

    let phase: 'deleting' | 'pause' | 'typing' = hasDeletePhase
      ? 'deleting'
      : 'typing'
    let phaseStartTime = 0
    let lastTypeTime = 0
    let nextCharDelay = 70
    let currentLen = startText.length

    const tick = (now: number) => {
      if (cancelled) return

      if (phaseStartTime === 0) {
        phaseStartTime = now
        lastTypeTime = now
      }

      if (phase === 'deleting') {
        const elapsed = now - phaseStartTime
        const rawProgress = Math.min(1, elapsed / actualDeleteDuration)
        const eased = easeInOutCubic(rawProgress)
        const targetLen = Math.max(
          prefixLen,
          Math.round(startText.length - charsToDelete * eased),
        )

        if (targetLen !== currentLen) {
          currentLen = targetLen
          updateDisplayed(startText.slice(0, currentLen))
        }

        if (rawProgress < 1) {
          rafId = window.requestAnimationFrame(tick)
          return
        }

        currentLen = prefixLen
        updateDisplayed(startText.slice(0, prefixLen))

        if (!hasTypePhase) {
          onCompleteRef.current?.()
          return
        }

        phase = 'pause'
        phaseStartTime = now
        rafId = window.requestAnimationFrame(tick)
        return
      }

      if (phase === 'pause') {
        if (now - phaseStartTime < pauseBetweenPhases) {
          rafId = window.requestAnimationFrame(tick)
          return
        }
        phase = 'typing'
        lastTypeTime = now
        nextCharDelay = typeSpeed
      }

      // Typing phase synced to animation frames
      if (now - lastTypeTime >= nextCharDelay) {
        currentLen = Math.min(text.length, currentLen + 1)
        const nextText = text.slice(0, currentLen)
        updateDisplayed(nextText)
        lastTypeTime = now

        if (currentLen >= text.length) {
          onCompleteRef.current?.()
          return
        }

        const lastChar = nextText[nextText.length - 1]
        nextCharDelay =
          lastChar === '.' || lastChar === '?' || lastChar === '!'
            ? typeSpeed * 3.2
            : lastChar === ','
              ? typeSpeed * 1.9
              : typeSpeed
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      cancelled = true
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [
    text,
    accessibleText,
    isInView,
    prefersReducedMotion,
    typeSpeed,
    deleteDuration,
  ])

  const srText = accessibleText ?? text

  const longestReserveText = useMemo(() => {
    const candidates = reserveTexts?.length
      ? [...reserveTexts, srText]
      : [srText]
    return candidates.reduce(
      (longest, item) => (item.length > longest.length ? item : longest),
      srText,
    )
  }, [reserveTexts, srText])

  const visibleText = prefersReducedMotion ? srText : displayed

  return (
    <span ref={containerRef} className={cn('relative inline-grid', className)}>
      {/* Accessible full string for screen readers (avoids live character spam) */}
      <span className="sr-only">{srText}</span>

      {/* Invisible ghost reserves height of longest variant so card height never jumps */}
      <span
        aria-hidden="true"
        className="invisible select-none pointer-events-none col-start-1 row-start-1"
      >
        {longestReserveText}
        {showCursor ? '\u2009' : ''}
      </span>

      {/* Visible animated typewriter text */}
      <span aria-hidden="true" className="col-start-1 row-start-1">
        {visibleText}
        {showCursor && !prefersReducedMotion && (
          <span
            aria-hidden="true"
            className={cn(
              'inline-block w-[2px] h-[0.88em] align-[-0.08em] ml-1 rounded-full bg-current animate-typewriter-cursor',
              cursorClassName,
            )}
          />
        )}
      </span>
    </span>
  )
}
