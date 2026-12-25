'use client'

import React, { useEffect, useState } from 'react'
import { getImageProps } from 'next/image'
import { ArrowDown, ArrowUpRight, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import KevinCutout from '@/components/images/profile-cutout.png'
import KevinMobileBg from '@/components/images/profile-mobile-bg.jpg'
import DecryptedText from '@/components/DecryptedText/DecryptedText'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'
import { SiteIdentity } from '@/lib/data'

const TRANSPARENT_PIXEL =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

interface ProfileProps {
  initialData?: SiteIdentity
  projectsCount?: number
  hideDesktopPortrait?: boolean
}

export default function Profile({
  initialData,
  projectsCount,
  hideDesktopPortrait = false,
}: ProfileProps) {
  const { locale, setLocale, t } = useLanguage()
  const [displayName, setDisplayName] = useState<string>(
    initialData?.displayName || '',
  )
  const [loading, setLoading] = useState(!initialData)

  useEffect(() => {
    if (initialData) return

    const fetchIdentity = async () => {
      try {
        const [{ db }, { doc, getDoc }] = await Promise.all([
          import('@/lib/firebase'),
          import('firebase/firestore'),
        ])
        const docSnap = await getDoc(doc(db, 'site_config', 'identity'))
        if (docSnap.exists() && docSnap.data().displayName) {
          setDisplayName(docSnap.data().displayName)
        } else {
          setDisplayName('Kevin Kantona')
        }
      } catch (error) {
        console.error('Error fetching displayName:', error)
        setDisplayName('Kevin Kantona')
      } finally {
        setLoading(false)
      }
    }

    fetchIdentity()
  }, [initialData])

  const handleScrollToAbout = (e: React.MouseEvent) => {
    e.preventDefault()
    const element = document.getElementById('about')
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 64
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
    }
  }

  const featuredProjectsCount =
    typeof projectsCount === 'number' && projectsCount > 0 ? projectsCount : 3

  const { props: mobileBgImgProps } = getImageProps({
    src: KevinMobileBg,
    alt: '',
    fill: true,
    sizes: '100vw',
  })

  const cutoutImgProps = !hideDesktopPortrait
    ? getImageProps({
        src: KevinCutout,
        alt: displayName || 'Kevin Kantona',
        fill: true,
        sizes: '(min-width: 1280px) 694px, (min-width: 1024px) 530px, 400px',
      }).props
    : null

  return (
    <div id="profile" className="scroll-mt-16">
      <section className="relative -mx-4 sm:-mx-6 md:mx-0 px-4 sm:px-8 md:px-0 min-h-[100svh] md:min-h-[calc(100svh-4rem)] flex flex-col justify-between pt-12 [@media(max-height:740px)]:pt-10 pb-20 md:pt-6 md:pb-0 overflow-hidden md:overflow-visible bg-[#6d6c65] md:bg-transparent">
        {/* Subtle Mobile-Only Language Switcher (since Header hides on initial mobile Hero) */}
        <div
          role="group"
          aria-label="Language switcher"
          className="md:hidden absolute top-3.5 right-4 z-20 inline-flex items-center rounded-full border border-white/25 bg-black/25 backdrop-blur-sm p-0.5 text-[10px] font-medium"
        >
          <button
            type="button"
            onClick={() => setLocale('en')}
            aria-pressed={locale === 'en'}
            className={cn(
              'px-2 py-0.5 rounded-full transition-colors cursor-pointer',
              locale === 'en'
                ? 'bg-white text-neutral-950'
                : 'text-white/75 hover:text-white',
            )}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLocale('id')}
            aria-pressed={locale === 'id'}
            className={cn(
              'px-2 py-0.5 rounded-full transition-colors cursor-pointer',
              locale === 'id'
                ? 'bg-white text-neutral-950'
                : 'text-white/75 hover:text-white',
            )}
          >
            ID
          </button>
        </div>

        {/* Phone & Small Foldable (< 768px) Full-Bleed Studio Photo Background */}
        <div
          aria-hidden="true"
          className="md:hidden absolute inset-0 z-0 pointer-events-none"
        >
          <div className="relative h-full w-full">
            <picture>
              <source
                media="(max-width: 767px)"
                srcSet={mobileBgImgProps.srcSet}
                sizes={mobileBgImgProps.sizes}
              />
              <img
                src={TRANSPARENT_PIXEL}
                alt=""
                fetchPriority="high"
                loading="eager"
                decoding="async"
                style={mobileBgImgProps.style}
                className="object-cover object-[30%_100%] min-[480px]:object-[50%_18%] select-none"
              />
            </picture>
          </div>
          {/* Soft editorial top & bottom legibility scrims keeping subject crisp */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/55" />
        </div>

        <div
          className={
            hideDesktopPortrait
              ? 'relative z-10 flex-1 flex items-stretch gap-6 xl:gap-8'
              : 'relative z-10 flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch md:items-end'
          }
        >
          {/* Editorial Left Vertical Rail (Desktop XL) */}
          <div
            aria-hidden="true"
            className={
              hideDesktopPortrait
                ? 'hidden xl:flex shrink-0 flex-col items-center justify-between self-stretch py-6 pb-12 text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground select-none'
                : 'hidden xl:flex xl:col-span-1 flex-col items-center justify-between self-stretch py-6 pb-12 text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground select-none'
            }
          >
            <span className="[writing-mode:vertical-rl] rotate-180">
              {t.hero.railRole}
            </span>
            <span className="w-px flex-1 bg-border my-5" />
            <span className="[writing-mode:vertical-rl] rotate-180">
              {new Date().getFullYear()}
            </span>
          </div>

          {/* Editorial Content Column */}
          <div
            className={
              hideDesktopPortrait
                ? 'flex-1 min-w-0 relative z-10 flex flex-col items-center text-center md:items-start md:text-left justify-between self-stretch md:pt-10 md:pb-12'
                : 'md:col-span-6 lg:col-span-5 xl:col-span-5 relative z-10 flex flex-col items-center text-center md:items-start md:text-left justify-between self-stretch md:pt-10 md:pb-12'
            }
          >
            {/* Top Group on Phone (Hello -> Bio -> Metrics); Full-height distributed on Tablet & Desktop */}
            <div className="w-full flex flex-col items-center md:items-start gap-3.5 [@media(max-height:740px)]:gap-2.5 md:gap-0 md:flex-1 md:justify-between">
              {/* Compact Metrics (Phone: below bio description; Tablet & Desktop: top-left) */}
              <div className="order-2 md:order-1 animate-hero-rise">
                <div className="flex items-center justify-center md:justify-start gap-6 sm:gap-10 md:gap-12">
                  <div>
                    <p className="text-xl sm:text-2xl md:text-3xl font-light md:font-normal tabular-nums tracking-tight text-white md:text-foreground drop-shadow-[0_1px_8px_rgba(0,0,0,0.2)] md:drop-shadow-none">
                      +5
                    </p>
                    <p className="text-[10px] md:text-xs uppercase md:normal-case tracking-[0.12em] sm:tracking-[0.14em] md:tracking-normal text-white/75 md:text-muted-foreground mt-0.5">
                      {t.hero.yearsLabel}
                    </p>
                  </div>
                  <div
                    className="h-7 md:h-8 w-px bg-white/30 md:bg-border"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xl sm:text-2xl md:text-3xl font-light md:font-normal tabular-nums tracking-tight text-white md:text-foreground drop-shadow-[0_1px_8px_rgba(0,0,0,0.2)] md:drop-shadow-none">
                      +{featuredProjectsCount}
                    </p>
                    <p className="text-[10px] md:text-xs uppercase md:normal-case tracking-[0.12em] sm:tracking-[0.14em] md:tracking-normal text-white/75 md:text-muted-foreground mt-0.5">
                      {t.hero.projectsLabel}
                    </p>
                  </div>
                </div>
              </div>

              {/* Huge Display Greeting + Intro */}
              <div className="order-1 md:order-2 space-y-2.5 [@media(max-height:740px)]:space-y-2 md:space-y-4 md:my-auto flex flex-col items-center md:items-start">
                <div className="animate-hero-rise">
                  <div className="space-y-1.5 md:space-y-2">
                    <h1 className="text-5xl [@media(max-height:740px)]:text-[2.75rem] sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6rem] font-extralight md:font-light tracking-[-0.04em] leading-[0.95] text-white md:text-foreground drop-shadow-[0_2px_14px_rgba(0,0,0,0.25)] md:drop-shadow-none">
                      {t.hero.greeting}
                    </h1>
                    <div className="min-h-[24px] flex items-center justify-center md:justify-start gap-2.5 md:gap-0">
                      {loading ? (
                        <div className="h-6 w-48 bg-white/20 md:bg-muted/60 rounded animate-pulse" />
                      ) : (
                        <>
                          <span
                            aria-hidden="true"
                            className="h-px w-5 bg-white/45 md:hidden"
                          />
                          <p className="text-sm sm:text-base md:text-lg text-white/85 md:text-muted-foreground tracking-wide md:tracking-normal">
                            <span className="hidden md:inline">— </span>
                            {t.hero.introPrefix}{' '}
                            <span className="font-semibold md:font-medium text-white md:text-foreground">
                              {displayName}
                            </span>
                          </p>
                          <span
                            aria-hidden="true"
                            className="h-px w-5 bg-white/45 md:hidden"
                          />
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 flex flex-col items-center md:items-start">
                  <div className="inline-flex items-center px-3 sm:px-3.5 py-1 rounded-full bg-white/12 border border-white/25 backdrop-blur-sm shadow-xs md:p-0 md:rounded-none md:bg-transparent md:border-0 md:backdrop-blur-none md:shadow-none">
                    <DecryptedText
                      text={t.hero.role}
                      animateOn="view"
                      speed={35}
                      maxIterations={15}
                      sequential={true}
                      revealDirection="start"
                      className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.16em] font-medium text-white md:text-base md:normal-case md:tracking-normal md:text-foreground/90"
                    />
                  </div>
                  <div className="max-w-[290px] sm:max-w-md">
                    <DecryptedText
                      text={t.hero.tagline}
                      animateOn="view"
                      speed={25}
                      maxIterations={15}
                      sequential={true}
                      revealDirection="start"
                      className="text-xs sm:text-sm md:text-base text-white/85 md:text-muted-foreground leading-relaxed drop-shadow-[0_1px_6px_rgba(0,0,0,0.2)] md:drop-shadow-none"
                    />
                  </div>
                </div>

                {/* Tablet & Desktop Primary Actions */}
                <div className="hidden md:block animate-hero-rise">
                  <div className="flex flex-wrap items-center gap-3 pt-3">
                    <Button asChild className="rounded-full px-6 cursor-pointer">
                      <a
                        href="https://www.linkedin.com/in/kevinkantona/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>{t.hero.viewLinkedin}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="rounded-full px-6 cursor-pointer"
                    >
                      <a
                        href="https://drive.google.com/file/d/1uHhwBb0sf5B7UV8Tns5wvPldDUQeBs8E/view?usp=sharing"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Download className="h-4 w-4" />
                        <span>{t.hero.downloadCv}</span>
                      </a>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Editorial Scroll Cue (Tablet & Desktop) */}
              <div className="hidden md:block md:order-3 animate-hero-rise">
                <a
                  href="#about"
                  onClick={handleScrollToAbout}
                  className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors w-fit cursor-pointer group"
                >
                  <span>{t.hero.scrollDown}</span>
                  <ArrowDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
                </a>
              </div>
            </div>

            {/* Phone-only Primary Actions (anchored cleanly at bottom over lower photo, centered) */}
            <div className="md:hidden w-full pt-3 animate-hero-rise">
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                <Button
                  asChild
                  className="rounded-full px-4 sm:px-5 text-xs sm:text-sm bg-white text-neutral-950 hover:bg-white/90 shadow-md cursor-pointer"
                >
                  <a
                    href="https://www.linkedin.com/in/kevinkantona/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{t.hero.viewLinkedin}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full px-4 sm:px-5 text-xs sm:text-sm bg-black/35 text-white border-white/30 backdrop-blur-md hover:bg-black/50 hover:text-white dark:bg-black/35 dark:text-white dark:border-white/30 dark:hover:bg-black/50 cursor-pointer"
                >
                  <a
                    href="https://drive.google.com/file/d/1uHhwBb0sf5B7UV8Tns5wvPldDUQeBs8E/view?usp=sharing"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span>{t.hero.downloadCv}</span>
                  </a>
                </Button>
              </div>
            </div>
          </div>

          {/* Standalone Desktop Portrait (only rendered when /profile is visited directly) */}
          {!hideDesktopPortrait && cutoutImgProps && (
            <div className="hidden md:flex md:col-span-6 lg:col-span-7 xl:col-span-6 justify-end self-end w-full">
              <div className="w-full flex justify-end animate-hero-rise">
                <div className="relative md:w-[400px] lg:w-[530px] xl:w-auto xl:h-[calc(100svh-7.5rem)] xl:max-h-[660px] xl:min-h-[540px] aspect-[1024/974] shrink-0">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-8 bottom-2 top-8 rounded-full bg-muted/80 dark:bg-muted/35 blur-2xl -z-10 pointer-events-none"
                  />
                  <picture>
                    <source
                      media="(min-width: 768px)"
                      srcSet={cutoutImgProps.srcSet}
                      sizes={cutoutImgProps.sizes}
                    />
                    <img
                      src={TRANSPARENT_PIXEL}
                      alt={cutoutImgProps.alt}
                      fetchPriority="high"
                      loading="eager"
                      decoding="async"
                      style={cutoutImgProps.style}
                      className="object-contain object-bottom select-none drop-shadow-[0_14px_28px_rgba(0,0,0,0.08)] dark:drop-shadow-[0_14px_28px_rgba(0,0,0,0.4)]"
                    />
                  </picture>
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-background via-background/55 to-transparent pointer-events-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
