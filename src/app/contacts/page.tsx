'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Gauge,
  Layers,
  Loader2,
  Send,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import SectionHeader from '@/components/SectionHeader/SectionHeader'
import FadeContent from '@/components/FadeContent/FadeContent'
import TypewriterText from '@/components/TypewriterText/TypewriterText'
import { useLanguage } from '@/components/language-provider'

const PILLAR_ICONS = {
  solutions: Layers,
  performance: Gauge,
  design: Sparkles,
} as const

export default function Contacts() {
  const { locale, t } = useLanguage()
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [forceShowForm, setForceShowForm] = useState(false)
  const nameInputRef = useRef<HTMLInputElement | null>(null)
  const focusCleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    return () => {
      focusCleanupRef.current?.()
    }
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  const [bannerIndex, setBannerIndex] = useState(0)
  const [activePhase, setActivePhase] = useState<
    'typing-title' | 'typing-desc' | 'holding' | 'deleting-desc'
  >('typing-title')
  const [titleTarget, setTitleTarget] = useState<string>(
    t.contacts.bannerSlides[0].title,
  )
  const [descTarget, setDescTarget] = useState<string>('')
  const nextSlideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const advanceAfterDeleteRef = useRef(false)
  const prevLocaleRef = useRef(locale)

  const bannerSlides = t.contacts.bannerSlides
  const activeSlide = bannerSlides[bannerIndex % bannerSlides.length]
  const reserveTitles = useMemo(
    () => bannerSlides.map((s) => s.title),
    [bannerSlides],
  )
  const reserveDescriptions = useMemo(
    () => bannerSlides.map((s) => s.description),
    [bannerSlides],
  )

  // Smoothly re-sequence whenever the user switches EN <-> ID
  useEffect(() => {
    if (prevLocaleRef.current === locale) return
    prevLocaleRef.current = locale

    if (nextSlideTimerRef.current) {
      clearTimeout(nextSlideTimerRef.current)
      nextSlideTimerRef.current = null
    }

    const nextSlide =
      t.contacts.bannerSlides[bannerIndex % t.contacts.bannerSlides.length]

    if (descTarget !== '') {
      advanceAfterDeleteRef.current = false
      setActivePhase('deleting-desc')
      setDescTarget('')
    } else {
      setActivePhase('typing-title')
      setTitleTarget(nextSlide.title)
    }
  }, [locale, t.contacts.bannerSlides, bannerIndex, descTarget])

  useEffect(() => {
    return () => {
      if (nextSlideTimerRef.current) {
        clearTimeout(nextSlideTimerRef.current)
      }
    }
  }, [])

  const handleTitleComplete = useCallback(() => {
    setActivePhase('typing-desc')
    setDescTarget(activeSlide.description)
  }, [activeSlide.description])

  const handleDescriptionComplete = useCallback(() => {
    if (activePhase === 'deleting-desc') {
      if (advanceAfterDeleteRef.current) {
        advanceAfterDeleteRef.current = false
        const nextIdx = (bannerIndex + 1) % bannerSlides.length
        setBannerIndex(nextIdx)
        setTitleTarget(bannerSlides[nextIdx].title)
      } else {
        setTitleTarget(activeSlide.title)
      }
      setActivePhase('typing-title')
      return
    }

    if (descTarget !== activeSlide.description) return
    setActivePhase('holding')
    if (prefersReducedMotion) return

    if (nextSlideTimerRef.current) {
      clearTimeout(nextSlideTimerRef.current)
    }
    nextSlideTimerRef.current = setTimeout(() => {
      advanceAfterDeleteRef.current = true
      setActivePhase('deleting-desc')
      setDescTarget('')
    }, 1100)
  }, [
    activePhase,
    bannerIndex,
    bannerSlides,
    activeSlide.title,
    activeSlide.description,
    descTarget,
    prefersReducedMotion,
  ])
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({ ...form, [e.target.id]: e.target.value })
  }

  const handleFocusForm = () => {
    const input = nameInputRef.current
    if (!input) return

    setForceShowForm(true)
    focusCleanupRef.current?.()
    focusCleanupRef.current = null

    const isMobileOrTouch = window.matchMedia(
      '(max-width: 767px), (pointer: coarse)',
    ).matches

    if (!isMobileOrTouch) {
      input.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
      const timerId = window.setTimeout(() => {
        input.focus({ preventScroll: true })
      }, 350)
      focusCleanupRef.current = () => window.clearTimeout(timerId)
      return
    }

    const vv = window.visualViewport
    const initialHeight = vv ? vv.height : window.innerHeight

    // Call focus synchronously inside the click handler so iOS Safari & Android Chrome open the keyboard
    input.focus({ preventScroll: true })

    const alignAboveKeyboard = (behavior: ScrollBehavior) => {
      if (document.activeElement !== input) return

      const currentHeight = vv ? vv.height : window.innerHeight
      const rect = input.getBoundingClientRect()
      const docTop = rect.top + window.scrollY
      const keyboardOpened = initialHeight - currentHeight > 100

      // Keep clear of the fixed 64px top header + field label
      const headerSafeTop = 96
      const keyboardGap = 24
      const desiredTop = keyboardOpened
        ? Math.max(headerSafeTop, currentHeight - rect.height - keyboardGap)
        : Math.max(headerSafeTop, Math.round(currentHeight * 0.35))

      window.scrollTo({
        top: Math.max(0, docTop - desiredTop),
        behavior,
      })
    }

    let cleanedUp = false
    const onViewportResize = () => alignAboveKeyboard('instant')
    const cleanup = () => {
      if (cleanedUp) return
      cleanedUp = true
      vv?.removeEventListener('resize', onViewportResize)
      window.removeEventListener('touchstart', cleanup)
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(settleTimerId)
      window.clearTimeout(endTimerId)
    }

    // Align after layout settles (forceShowForm removes any FadeContent translateY)
    const rafId = window.requestAnimationFrame(() => {
      alignAboveKeyboard('instant')
    })

    vv?.addEventListener('resize', onViewportResize, { passive: true })
    window.addEventListener('touchstart', cleanup, { passive: true })

    const settleTimerId = window.setTimeout(() => {
      alignAboveKeyboard('instant')
    }, 300)
    const endTimerId = window.setTimeout(() => {
      alignAboveKeyboard('instant')
      cleanup()
    }, 650)

    focusCleanupRef.current = cleanup
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.name || !form.email || !form.message) {
      setStatus({
        type: 'error',
        message: t.contacts.form.requiredError,
      })
      return
    }

    setIsLoading(true)
    setStatus(null)

    try {
      const [{ app }, { getFirestore, collection, addDoc, serverTimestamp }] =
        await Promise.all([
          import('@/lib/firebase-app'),
          import('firebase/firestore'),
        ])
      const db = getFirestore(app)
      await addDoc(collection(db, 'client_messages'), {
        ...form,
        createdAt: serverTimestamp(),
      })

      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      }).catch((err) => console.error('Notification error:', err))

      setForm({ name: '', email: '', subject: '', message: '' })
      setStatus({
        type: 'success',
        message: t.contacts.form.successMessage,
      })
    } catch (error) {
      console.error('Error adding document: ', error)
      setStatus({
        type: 'error',
        message: t.contacts.form.errorMessage,
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <section
        id="contacts"
        className="py-16 md:py-24 border-t border-border/80 scroll-mt-16 space-y-12 md:space-y-16"
      >
        {/* High-Contrast Editorial CTA Banner */}
        <FadeContent yOffset={24} duration={650} threshold={0.1}>
          <div className="relative overflow-hidden rounded-3xl bg-foreground text-background px-6 py-10 sm:px-10 sm:py-12 md:px-12 md:py-14 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.04),transparent_50%)] dark:bg-[radial-gradient(circle_at_top_right,rgba(0,0,0,0.03),transparent_50%)]">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-background/65">
                  <span className="h-1.5 w-1.5 rounded-full bg-background/70" />
                  <span>{t.contacts.bannerEyebrow}</span>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-[2.75rem] font-light tracking-[-0.03em] leading-[1.08]">
                  <TypewriterText
                    text={titleTarget}
                    accessibleText={activeSlide.title}
                    reserveTexts={reserveTitles}
                    typeSpeed={32}
                    deleteDuration={420}
                    showCursor={activePhase === 'typing-title'}
                    onComplete={handleTitleComplete}
                  />
                </h2>
                <p className="text-sm sm:text-base text-background/75 leading-relaxed max-w-xl">
                  <TypewriterText
                    text={descTarget}
                    accessibleText={activeSlide.description}
                    reserveTexts={reserveDescriptions}
                    typeSpeed={15}
                    deleteDuration={480}
                    showCursor={activePhase !== 'typing-title'}
                    onComplete={handleDescriptionComplete}
                  />
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  type="button"
                  onClick={handleFocusForm}
                  className="rounded-full px-6 bg-background text-foreground hover:bg-background/90 cursor-pointer"
                >
                  <span>{t.contacts.bannerCta}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full px-6 border-background/25 bg-transparent text-background hover:bg-background/10 hover:text-background dark:border-background/25 dark:bg-transparent dark:text-background dark:hover:bg-background/10 dark:hover:text-background cursor-pointer"
                >
                  <a
                    href="https://www.linkedin.com/in/kevinkantona/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </FadeContent>

        {/* 2-Column Contact Details + Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Header + Value Pillars */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <SectionHeader
              eyebrow={t.contacts.eyebrow}
              title={t.contacts.title}
              description={t.contacts.description}
              className="mb-2"
            />

            <div className="space-y-3.5">
              {t.contacts.pillars.map((pillar, index) => {
                const Icon = PILLAR_ICONS[pillar.key]
                return (
                  <FadeContent
                    key={pillar.key}
                    yOffset={20}
                    duration={600}
                    delay={80 + index * 75}
                    threshold={0.08}
                  >
                    <div className="flex items-start gap-3.5 rounded-2xl border border-border/70 bg-background/60 hover:bg-muted/40 transition-colors p-4 group">
                      <div className="h-9 w-9 rounded-full bg-foreground text-background flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm sm:text-[15px] font-semibold text-foreground leading-snug">
                          {pillar.title}
                        </p>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-0.5">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  </FadeContent>
                )
              })}
            </div>
          </div>

          {/* Right Column: Editorial Contact Form Card */}
          <div className="lg:col-span-7">
            <FadeContent
              yOffset={24}
              duration={650}
              delay={140}
              threshold={0.08}
              forceVisible={forceShowForm}
            >
              <Card className="rounded-3xl border-border/70 bg-card/95 shadow-xs py-0">
                <CardContent className="p-6 sm:p-8">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="name"
                          className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground"
                        >
                          {t.contacts.form.nameLabel}
                        </label>
                        <input
                          ref={nameInputRef}
                          id="name"
                          className="w-full px-3.5 py-2.5 text-base sm:text-sm scroll-mt-24 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring transition-shadow"
                          placeholder={t.contacts.form.namePlaceholder}
                          value={form.name}
                          onChange={handleChange}
                          disabled={isLoading}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="email"
                          className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground"
                        >
                          {t.contacts.form.emailLabel}
                        </label>
                        <input
                          id="email"
                          type="email"
                          className="w-full px-3.5 py-2.5 text-base sm:text-sm scroll-mt-24 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring transition-shadow"
                          placeholder={t.contacts.form.emailPlaceholder}
                          value={form.email}
                          onChange={handleChange}
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="subject"
                        className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground"
                      >
                        {t.contacts.form.subjectLabel}
                      </label>
                      <input
                        id="subject"
                        className="w-full px-3.5 py-2.5 text-base sm:text-sm scroll-mt-24 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring transition-shadow"
                        placeholder={t.contacts.form.subjectPlaceholder}
                        value={form.subject}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="message"
                        className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground"
                      >
                        {t.contacts.form.messageLabel}
                      </label>
                      <textarea
                        id="message"
                        rows={4}
                        className="w-full px-3.5 py-2.5 text-base sm:text-sm scroll-mt-24 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring transition-shadow resize-none"
                        placeholder={t.contacts.form.messagePlaceholder}
                        value={form.message}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                    </div>

                    {status && (
                      <div
                        className={`p-3.5 rounded-xl text-sm ${
                          status.type === 'success'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            : 'bg-destructive/10 text-destructive border border-destructive/20'
                        }`}
                      >
                        {status.message}
                      </div>
                    )}

                    <Button
                      className="w-full rounded-full h-11 cursor-pointer"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>{t.contacts.form.sending}</span>
                        </>
                      ) : (
                        <>
                          <span>{t.contacts.form.submit}</span>
                          <Send className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </FadeContent>
          </div>
        </div>
      </section>
    </div>
  )
}
