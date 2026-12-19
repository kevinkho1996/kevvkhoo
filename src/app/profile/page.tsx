'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { ArrowDown, ArrowUpRight, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import KevinCutout from '@/components/images/profile-cutout.png'
import DecryptedText from '@/components/DecryptedText/DecryptedText'
import FadeContent from '@/components/FadeContent/FadeContent'
import { db } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'
import { SiteIdentity } from '@/lib/data'

interface ProfileProps {
  initialData?: SiteIdentity
  projectsCount?: number
}

export default function Profile({ initialData, projectsCount }: ProfileProps) {
  const [displayName, setDisplayName] = useState<string>(
    initialData?.displayName || '',
  )
  const [loading, setLoading] = useState(!initialData)

  useEffect(() => {
    if (initialData) return

    const fetchIdentity = async () => {
      try {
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

  return (
    <div id="profile" className="scroll-mt-16">
      <section className="relative pt-6 md:pt-12 pb-0 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-end">
          {/* Editorial Left Vertical Rail (Desktop XL) */}
          <div
            aria-hidden="true"
            className="hidden xl:flex xl:col-span-1 flex-col items-center justify-between self-stretch py-4 pb-12 text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground/70 select-none"
          >
            <span className="[writing-mode:vertical-rl] rotate-180">
              Frontend Engineer
            </span>
            <span className="w-px flex-1 bg-border my-5" />
            <span className="[writing-mode:vertical-rl] rotate-180">
              {new Date().getFullYear()}
            </span>
          </div>

          {/* Left Editorial Content Column */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-between pb-2 lg:pb-12 space-y-6 md:space-y-8">
            {/* Status Badge + Compact Metrics */}
            <div className="space-y-5">
              <FadeContent yOffset={12} duration={550} delay={0}>
                <Badge
                  variant="secondary"
                  className="rounded-full px-3 py-1 gap-2 font-medium border border-border/70"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Open for new opportunity</span>
                </Badge>
              </FadeContent>

              <FadeContent yOffset={14} duration={600} delay={60}>
                <div className="flex items-center gap-8 sm:gap-12">
                  <div>
                    <p className="text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
                      +5
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Years experience
                    </p>
                  </div>
                  <div className="h-8 w-px bg-border" aria-hidden="true" />
                  <div>
                    <p className="text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
                      +{featuredProjectsCount}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Featured projects
                    </p>
                  </div>
                </div>
              </FadeContent>
            </div>

            {/* Huge Display Greeting + Intro */}
            <div className="space-y-4">
              <FadeContent yOffset={18} duration={650} delay={100}>
                <div className="space-y-2.5">
                  <h1 className="text-6xl sm:text-7xl lg:text-[5.5rem] font-light tracking-[-0.04em] leading-[0.95] text-foreground">
                    Hello
                  </h1>
                  <div className="min-h-[28px] flex items-center">
                    {loading ? (
                      <div className="h-6 w-48 bg-muted/60 rounded animate-pulse" />
                    ) : (
                      <p className="text-base sm:text-lg text-muted-foreground">
                        — It&apos;s{' '}
                        <span className="font-medium text-foreground">
                          {displayName}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </FadeContent>

              <div className="space-y-1.5 pt-1">
                <div className="min-h-[24px]">
                  <DecryptedText
                    text="Software Engineer FrontEnd"
                    animateOn="view"
                    speed={35}
                    maxIterations={15}
                    sequential={true}
                    revealDirection="start"
                    className="text-sm sm:text-base font-medium text-foreground/90"
                  />
                </div>
                <div className="min-h-[48px] sm:min-h-[52px] max-w-lg">
                  <DecryptedText
                    text="I develop internal mobile and web application that help teams work more efficiently and effectively"
                    animateOn="view"
                    speed={25}
                    maxIterations={15}
                    sequential={true}
                    revealDirection="start"
                    className="text-sm sm:text-base text-muted-foreground leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Primary Actions */}
            <FadeContent yOffset={14} duration={600} delay={180}>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="https://www.linkedin.com/in/kevinkantona/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="rounded-full px-6 cursor-pointer">
                    <span>View LinkedIn</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </a>
                <a
                  href="https://drive.google.com/file/d/1uHhwBb0sf5B7UV8Tns5wvPldDUQeBs8E/view?usp=sharing"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="outline"
                    className="rounded-full px-6 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download CV</span>
                  </Button>
                </a>
              </div>
            </FadeContent>

            {/* Editorial Scroll Cue (Desktop) */}
            <FadeContent yOffset={10} duration={600} delay={280}>
              <a
                href="#about"
                onClick={handleScrollToAbout}
                className="hidden md:inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors w-fit pt-2 cursor-pointer group"
              >
                <span>Scroll down</span>
                <ArrowDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
              </a>
            </FadeContent>
          </div>

          {/* Right Cutout Portrait Column */}
          <div className="lg:col-span-6 xl:col-span-5 flex justify-center lg:justify-end self-end">
            <FadeContent
              yOffset={16}
              duration={1500}
              easing="cubic-bezier(0.25, 0.46, 0.45, 0.94)"
              initialOpacity={0}
              delay={1000}
              className="w-full flex justify-center lg:justify-end"
            >
              <div className="relative w-full max-w-[300px] sm:max-w-[370px] lg:max-w-[440px] aspect-[1024/974]">
                {/* Soft editorial backdrop glow */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-6 bottom-2 top-8 rounded-full bg-muted/80 dark:bg-muted/35 blur-2xl -z-10 pointer-events-none"
                />
                <Image
                  src={KevinCutout}
                  alt={displayName || 'Kevin Kantona'}
                  fill
                  sizes="(max-width: 640px) 300px, (max-width: 1024px) 370px, 440px"
                  className="object-contain object-bottom select-none drop-shadow-[0_14px_28px_rgba(0,0,0,0.08)] dark:drop-shadow-[0_14px_28px_rgba(0,0,0,0.4)]"
                  priority
                />
                {/* Seamless bottom fade into canvas */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-background via-background/50 to-transparent pointer-events-none"
                />
              </div>
            </FadeContent>
          </div>
        </div>
      </section>
    </div>
  )
}
