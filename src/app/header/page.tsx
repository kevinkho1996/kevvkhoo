'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language-provider'
import LanguageSwitcher from '@/components/LanguageSwitcher'

export default function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useLanguage()
  const [activeSection, setActiveSection] = useState<string>('profile')
  const [isScrolled, setIsScrolled] = useState(false)
  const [showMobileHeader, setShowMobileHeader] = useState(false)
  const [isInputFocused, setIsInputFocused] = useState(false)

  useEffect(() => {
    const isEditable = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false
      const tag = el.tagName
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        el.isContentEditable
      )
    }

    let blurTimer: number | undefined
    const onFocusIn = (e: FocusEvent) => {
      window.clearTimeout(blurTimer)
      if (isEditable(e.target)) setIsInputFocused(true)
    }
    const onFocusOut = () => {
      window.clearTimeout(blurTimer)
      blurTimer = window.setTimeout(() => {
        setIsInputFocused(isEditable(document.activeElement))
      }, 60)
    }

    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    return () => {
      window.clearTimeout(blurTimer)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [])

  const navItems = [
    { id: 'about', label: t.nav.about, shortLabel: t.nav.aboutShort },
    { id: 'projects', label: t.nav.projects, shortLabel: t.nav.projects },
    { id: 'skills', label: t.nav.skills, shortLabel: t.nav.skills },
    { id: 'contacts', label: t.nav.contact, shortLabel: t.nav.contact },
  ] as const

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12)

      const aboutEl = document.getElementById('about')
      if (aboutEl) {
        setShowMobileHeader(aboutEl.getBoundingClientRect().top <= 140)
      } else {
        setShowMobileHeader(true)
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return
    if (pathname?.startsWith('/projects')) {
      setActiveSection('projects')
      return
    }

    const sectionIds = ['profile', 'about', 'projects', 'skills', 'contacts']
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id)
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.3, 0.6],
      },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])

  if (pathname?.startsWith('/admin')) return null

  const handleScroll = (e: React.MouseEvent, targetId: string) => {
    e.preventDefault()

    if (pathname !== '/') {
      if (targetId === 'projects' && pathname === '/projects') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
      router.push(targetId === 'profile' ? '/' : `/#${targetId}`)
      return
    }

    if (targetId === 'profile') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setActiveSection('profile')
      return
    }
    const element = document.getElementById(targetId)
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 64
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
      setActiveSection(targetId)
    }
  }

  const getSectionHref = (targetId: string) =>
    pathname === '/' ? `#${targetId}` : `/#${targetId}`

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 md:sticky z-40 w-full transition-all duration-300 ease-out',
          showMobileHeader
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-full opacity-0 pointer-events-none md:translate-y-0 md:opacity-100 md:pointer-events-auto',
          isScrolled
            ? 'border-b border-border/80 bg-background/90 backdrop-blur-md'
            : 'border-b border-transparent bg-background/80 backdrop-blur-sm',
        )}
      >
        <div className="container mx-auto px-3.5 sm:px-6 flex h-16 items-center justify-between gap-3 max-w-6xl">
          <div className="flex items-center gap-10">
            <button
              type="button"
              onClick={(e) => handleScroll(e, 'profile')}
              className="group flex items-center gap-2 sm:gap-2.5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
              aria-label="Kevin Kantona, scroll to top"
            >
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background text-sm font-semibold tracking-tight transition-transform duration-200 group-hover:scale-105"
              >
                K
              </span>
              <span className="font-semibold text-sm sm:text-base tracking-tight text-foreground">
                Kevin Kantona
              </span>
            </button>

            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-7"
            >
              {navItems.map((item) => {
                const isActive = activeSection === item.id
                return (
                  <a
                    key={item.id}
                    href={getSectionHref(item.id)}
                    onClick={(e) => handleScroll(e, item.id)}
                    className={cn(
                      'text-sm transition-colors cursor-pointer py-1 relative',
                      isActive
                        ? 'text-foreground font-medium'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {item.label}
                    <span
                      className={cn(
                        'absolute left-0 right-0 -bottom-0.5 h-px bg-foreground transition-transform duration-300 origin-left',
                        isActive ? 'scale-x-100' : 'scale-x-0',
                      )}
                    />
                  </a>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center">
            {/* Compact EN | ID Language Switcher */}
            <LanguageSwitcher variant="default" />
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Pill Navigation */}
      <nav
        aria-label="Mobile navigation"
        className={cn(
          'md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-max max-w-[calc(100vw-1.5rem)] transition-all duration-200',
          isInputFocused
            ? 'translate-y-20 opacity-0 pointer-events-none'
            : 'translate-y-0 opacity-100 pointer-events-auto',
        )}
      >
        <div className="flex items-center gap-1 rounded-full border border-border/80 bg-background/90 backdrop-blur-md p-1.5 shadow-lg">
          {navItems.map((item) => {
            const isActive = activeSection === item.id
            return (
              <a
                key={item.id}
                href={getSectionHref(item.id)}
                onClick={(e) => handleScroll(e, item.id)}
                className={cn(
                  'px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                  isActive
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {item.shortLabel}
              </a>
            )
          })}
        </div>
      </nav>
    </>
  )
}
