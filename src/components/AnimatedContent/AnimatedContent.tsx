'use client'
import React, { useRef, useEffect, ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

interface AnimatedContentProps {
  children: ReactNode
  distance?: number
  direction?: 'vertical' | 'horizontal'
  reverse?: boolean
  duration?: number
  ease?: string | ((progress: number) => number)
  initialOpacity?: number
  animateOpacity?: boolean
  scale?: number
  threshold?: number
  delay?: number
  className?: string
  onComplete?: () => void
}

const AnimatedContent: React.FC<AnimatedContentProps> = ({
  children,
  distance = 40,
  direction = 'vertical',
  reverse = false,
  duration = 0.65,
  ease = 'power3.out',
  initialOpacity = 0,
  animateOpacity = true,
  scale = 1,
  threshold = 0.1,
  delay = 0,
  className = '',
  onComplete,
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (prefersReducedMotion) {
      gsap.set(el, { clearProps: 'all', opacity: 1 })
      onCompleteRef.current?.()
      return
    }

    const axis = direction === 'horizontal' ? 'x' : 'y'
    const offset = reverse ? -distance : distance
    const startPct = (1 - threshold) * 100

    // Scope GSAP animations and ScrollTrigger strictly to this component instance
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          [axis]: offset,
          scale,
          opacity: animateOpacity ? initialOpacity : 1,
          force3D: true,
        },
        {
          [axis]: 0,
          scale: 1,
          opacity: 1,
          duration,
          ease,
          delay,
          force3D: true,
          clearProps: 'transform,willChange',
          onComplete: () => onCompleteRef.current?.(),
          scrollTrigger: {
            trigger: el,
            start: `top ${startPct}%`,
            toggleActions: 'play none none none',
            once: true,
          },
        },
      )
    }, ref)

    return () => {
      ctx.revert()
    }
  }, [
    distance,
    direction,
    reverse,
    duration,
    ease,
    initialOpacity,
    animateOpacity,
    scale,
    threshold,
    delay,
  ])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

export default AnimatedContent
