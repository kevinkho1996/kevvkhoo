'use client'
import { useEffect, useState, useRef, useMemo } from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'

interface DecryptedTextProps extends HTMLMotionProps<'span'> {
  text: string
  speed?: number
  maxIterations?: number
  sequential?: boolean
  revealDirection?: 'start' | 'end' | 'center'
  useOriginalCharsOnly?: boolean
  characters?: string
  className?: string
  encryptedClassName?: string
  parentClassName?: string
  animateOn?: 'view' | 'hover'
  charsPerTick?: number
}

interface ScrambleState {
  displayText: string
  revealedCount: number
  isScrambling: boolean
}

// Character width buckets keep line width stable in proportional fonts (prevents jitter/reflow)
const NARROW_CHARS = 'iljtfrI1'
const MEDIUM_CHARS = 'abcdeghknopqsuvxyz23456789'
const WIDE_CHARS = 'mwABCDEFGHKMNOPQRSTUVXYZ'

function pickMatchedChar(originalChar: string, fallbackChars: string[]): string {
  if (NARROW_CHARS.includes(originalChar)) {
    return NARROW_CHARS[Math.floor(Math.random() * NARROW_CHARS.length)]
  }
  if (WIDE_CHARS.includes(originalChar)) {
    return WIDE_CHARS[Math.floor(Math.random() * WIDE_CHARS.length)]
  }
  if (MEDIUM_CHARS.includes(originalChar)) {
    return MEDIUM_CHARS[Math.floor(Math.random() * MEDIUM_CHARS.length)]
  }
  if (fallbackChars.length === 0) return originalChar
  return fallbackChars[Math.floor(Math.random() * fallbackChars.length)]
}

export default function DecryptedText({
  text,
  speed = 40,
  maxIterations = 10,
  sequential = false,
  revealDirection = 'start',
  useOriginalCharsOnly = false,
  characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
  className = '',
  parentClassName = '',
  encryptedClassName = '',
  animateOn = 'hover',
  charsPerTick,
  ...props
}: DecryptedTextProps) {
  const [isActive, setIsActive] = useState<boolean>(false)
  const [hasAnimated, setHasAnimated] = useState<boolean>(false)
  const [state, setState] = useState<ScrambleState>({
    displayText: text,
    revealedCount: text.length,
    isScrambling: false,
  })
  const containerRef = useRef<HTMLSpanElement>(null)
  const revealedSetRef = useRef<Set<number>>(new Set())

  const availableChars = useMemo(
    () =>
      useOriginalCharsOnly
        ? Array.from(new Set(text.split(''))).filter((char) => char !== ' ')
        : characters.split(''),
    [text, characters, useOriginalCharsOnly],
  )

  const stepSize = useMemo(() => {
    if (charsPerTick && charsPerTick > 0) return charsPerTick
    if (!sequential) return 1
    if (text.length > 60) return 3
    if (text.length > 35) return 2
    return 1
  }, [charsPerTick, sequential, text.length])

  useEffect(() => {
    if (!isActive) {
      revealedSetRef.current = new Set()
      setState({
        displayText: text,
        revealedCount: text.length,
        isScrambling: false,
      })
      return
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReducedMotion) {
      setState({
        displayText: text,
        revealedCount: text.length,
        isScrambling: false,
      })
      return
    }

    let rafId = 0
    let lastTick = 0
    let currentIteration = 0
    const revealedSet = new Set<number>()
    revealedSetRef.current = revealedSet

    const getNextIndex = (): number => {
      const textLength = text.length
      switch (revealDirection) {
        case 'start':
          return revealedSet.size
        case 'end':
          return textLength - 1 - revealedSet.size
        case 'center': {
          const middle = Math.floor(textLength / 2)
          const offset = Math.floor(revealedSet.size / 2)
          const nextIndex =
            revealedSet.size % 2 === 0 ? middle + offset : middle - offset - 1

          if (
            nextIndex >= 0 &&
            nextIndex < textLength &&
            !revealedSet.has(nextIndex)
          ) {
            return nextIndex
          }
          for (let i = 0; i < textLength; i++) {
            if (!revealedSet.has(i)) return i
          }
          return 0
        }
        default:
          return revealedSet.size
      }
    }

    const shuffleText = (): string => {
      if (availableChars.length === 0) return text
      const chars = text.split('')
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i]
        if (ch === ' ' || revealedSet.has(i)) continue
        chars[i] = useOriginalCharsOnly
          ? availableChars[Math.floor(Math.random() * availableChars.length)]
          : pickMatchedChar(ch, availableChars)
      }
      return chars.join('')
    }

    const tick = (timestamp: number) => {
      if (timestamp - lastTick < speed) {
        rafId = window.requestAnimationFrame(tick)
        return
      }
      lastTick = timestamp

      if (sequential) {
        for (let s = 0; s < stepSize && revealedSet.size < text.length; s++) {
          revealedSet.add(getNextIndex())
        }

        if (revealedSet.size >= text.length) {
          setState({
            displayText: text,
            revealedCount: text.length,
            isScrambling: false,
          })
          return
        }

        setState({
          displayText: shuffleText(),
          revealedCount: revealedSet.size,
          isScrambling: true,
        })
        rafId = window.requestAnimationFrame(tick)
      } else {
        currentIteration++
        if (currentIteration >= maxIterations) {
          setState({
            displayText: text,
            revealedCount: text.length,
            isScrambling: false,
          })
          return
        }

        setState({
          displayText: shuffleText(),
          revealedCount: 0,
          isScrambling: true,
        })
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [
    isActive,
    text,
    speed,
    maxIterations,
    sequential,
    revealDirection,
    availableChars,
    useOriginalCharsOnly,
    stepSize,
  ])

  useEffect(() => {
    if (animateOn !== 'view' || hasAnimated) return

    const currentRef = containerRef.current
    if (!currentRef) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsActive(true)
            setHasAnimated(true)
            observer.disconnect()
            break
          }
        }
      },
      { threshold: 0.1 },
    )

    observer.observe(currentRef)

    return () => observer.disconnect()
  }, [animateOn, hasAnimated])

  const hoverProps =
    animateOn === 'hover'
      ? {
          onMouseEnter: () => setIsActive(true),
          onMouseLeave: () => setIsActive(false),
        }
      : {}

  const useFastTwoSpanRender =
    !state.isScrambling ||
    (sequential && (revealDirection === 'start' || revealDirection === 'end'))

  return (
    <motion.span
      ref={containerRef}
      className={`relative inline-grid whitespace-pre-wrap ${parentClassName}`}
      {...hoverProps}
      {...props}
    >
      <span className="sr-only">{text}</span>

      {/* Invisible ghost copy locks exact final width & height to prevent layout jitter */}
      <span
        aria-hidden="true"
        className={`invisible select-none col-start-1 row-start-1 ${className}`}
      >
        {text}
      </span>

      <span aria-hidden="true" className="col-start-1 row-start-1">
        {!state.isScrambling ? (
          <span className={className}>{state.displayText}</span>
        ) : useFastTwoSpanRender && revealDirection === 'start' ? (
          <>
            <span className={className}>
              {state.displayText.slice(0, state.revealedCount)}
            </span>
            <span className={encryptedClassName || className}>
              {state.displayText.slice(state.revealedCount)}
            </span>
          </>
        ) : useFastTwoSpanRender && revealDirection === 'end' ? (
          <>
            <span className={encryptedClassName || className}>
              {state.displayText.slice(0, text.length - state.revealedCount)}
            </span>
            <span className={className}>
              {state.displayText.slice(text.length - state.revealedCount)}
            </span>
          </>
        ) : (
          state.displayText.split('').map((char, index) => {
            const isRevealed = revealedSetRef.current.has(index)
            return (
              <span
                key={index}
                className={
                  isRevealed ? className : encryptedClassName || className
                }
              >
                {char}
              </span>
            )
          })
        )}
      </span>
    </motion.span>
  )
}
