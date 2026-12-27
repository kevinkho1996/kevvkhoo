'use client'
import { useRef, useEffect, useState, ReactNode } from 'react'

interface FadeContentProps {
  children: ReactNode
  blur?: boolean
  duration?: number
  easing?: string
  delay?: number
  threshold?: number
  rootMargin?: string
  initialOpacity?: number
  yOffset?: number
  className?: string
  forceVisible?: boolean
}

const FadeContent: React.FC<FadeContentProps> = ({
  children,
  blur = false,
  duration = 650,
  easing = 'cubic-bezier(0.22, 1, 0.36, 1)',
  delay = 0,
  threshold = 0.1,
  rootMargin = '0px 0px -32px 0px',
  initialOpacity = 0,
  yOffset = 0,
  className = '',
  forceVisible = false,
}) => {
  const [inView, setInView] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (forceVisible) return
    const element = ref.current
    if (!element) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (prefersReduced) {
      setReducedMotion(true)
      setInView(true)
      return
    }

    let timeoutId: ReturnType<typeof setTimeout> | undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.unobserve(element)
          if (delay > 0) {
            timeoutId = setTimeout(() => {
              setInView(true)
            }, delay)
          } else {
            setInView(true)
          }
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(element)

    return () => {
      if (timeoutId) clearTimeout(timeoutId)
      observer.disconnect()
    }
  }, [threshold, rootMargin, delay, forceVisible])

  const isVisible = inView || forceVisible

  const transitions = [
    `opacity ${duration}ms ${easing}`,
    yOffset !== 0 ? `transform ${duration}ms ${easing}` : null,
    blur ? `filter ${duration}ms ${easing}` : null,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <div
      ref={ref}
      className={className}
      style={
        reducedMotion || forceVisible
          ? undefined
          : {
              opacity: isVisible ? 1 : initialOpacity,
              transform:
                yOffset !== 0
                  ? isVisible
                    ? 'translate3d(0, 0, 0)'
                    : `translate3d(0, ${yOffset}px, 0)`
                  : undefined,
              filter: blur ? (isVisible ? 'blur(0px)' : 'blur(6px)') : undefined,
              transition: transitions,
              willChange: isVisible ? 'auto' : 'opacity, transform',
            }
      }
    >
      {children}
    </div>
  )
}

export default FadeContent
