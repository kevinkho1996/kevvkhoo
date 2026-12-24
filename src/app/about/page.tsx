'use client'

import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Code2,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  MapPin,
} from 'lucide-react'
import { db } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'
import { SiteIdentity } from '@/lib/data'
import SectionHeader from '@/components/SectionHeader/SectionHeader'
import FadeContent from '@/components/FadeContent/FadeContent'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface AboutProps {
  initialData?: SiteIdentity
}

const KEY_FACTS = [
  {
    icon: GraduationCap,
    label: 'Education',
    value: 'B.S. Computer Science',
    meta: 'Universitas Ciputra',
  },
  {
    icon: MapPin,
    label: 'Location',
    value: 'South Tangerang, Banten',
    meta: 'Indonesia',
  },
  {
    icon: Globe,
    label: 'Languages',
    value: 'Indonesian, English, German',
    meta: 'Multilingual collaboration',
  },
  {
    icon: Code2,
    label: 'Core Focus',
    value: 'Web & Mobile Frontend',
    meta: 'React Native, Next.js & UI systems',
  },
] as const

export default function About({ initialData }: AboutProps) {
  const [bio, setBio] = useState<string>(initialData?.bio || '')
  const [displayName, setDisplayName] = useState<string>(
    initialData?.displayName || 'Kevin Kantona',
  )
  const [loading, setLoading] = useState(!initialData)

  useEffect(() => {
    if (initialData) return

    const fetchIdentity = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'site_config', 'identity'))

        if (docSnap.exists()) {
          setBio(docSnap.data().bio || '')
          if (docSnap.data().displayName) {
            setDisplayName(docSnap.data().displayName)
          }
        } else {
          setBio(
            'I am a software engineer specializing in frontend experiences with a deep passion for interaction design...',
          )
        }
      } catch (error) {
        console.error('Error fetching bio:', error)
        setBio(
          'I am a software engineer specializing in frontend experiences with a deep passion for interaction design...',
        )
      } finally {
        setLoading(false)
      }
    }

    fetchIdentity()
  }, [initialData])

  const handleScrollToContacts = (e: React.MouseEvent) => {
    e.preventDefault()
    const element = document.getElementById('contacts')
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 64
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
    }
  }

  return (
    <div>
      <section
        id="about"
        className="py-16 md:py-24 border-t border-border/80 scroll-mt-16"
      >
        <SectionHeader
          eyebrow="About"
          title="About Me"
          description="A closer look at my background, leadership approach, and craft."
          className="mb-6"
        />

        <FadeContent yOffset={24} duration={650} delay={80} threshold={0.08}>
          <Card className="rounded-3xl border-border/70 bg-card/95 shadow-sm py-0 overflow-hidden">
            <CardContent className="p-6 sm:p-8 space-y-6">
              {/* Personal Letter Opening */}
              <div className="space-y-1">
                <p className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
                  I&apos;m {displayName}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  FrontEnd Engineer &amp; Tech Lead · 5+ Years Experience
                </p>
              </div>

              {/* Bio from Firebase */}
              <div className="min-h-[140px]">
                {loading ? (
                  <div className="space-y-3">
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-full" />
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-[90%]" />
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-[95%]" />
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-[80%]" />
                  </div>
                ) : (
                  <p className="text-sm sm:text-[15px] text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {bio}
                  </p>
                )}
              </div>

              {/* Compact Key Facts Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-5 border-t border-border/70">
                {KEY_FACTS.map((fact) => {
                  const Icon = fact.icon
                  return (
                    <div
                      key={fact.label}
                      className="flex items-start gap-3 rounded-2xl bg-muted/40 border border-border/50 p-3.5"
                    >
                      <div className="h-8 w-8 rounded-full bg-foreground text-background flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                          {fact.label}
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-foreground leading-snug mt-0.5">
                          {fact.value}
                        </p>
                        <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                          {fact.meta}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Editorial Action & Connect Footer */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button
                  type="button"
                  onClick={handleScrollToContacts}
                  className="rounded-full px-5 cursor-pointer group"
                >
                  <span>Let&apos;s Talk</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Button>

                <div className="h-6 w-px bg-border/80 hidden sm:block" />

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground mr-1">
                    Let&apos;s Connect
                  </span>
                  <a
                    href="https://www.linkedin.com/in/kevinkantona/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                  >
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <Linkedin className="h-4 w-4" />
                    </Button>
                  </a>
                  <a
                    href="https://github.com/kevinkho1996"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                  >
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <Github className="h-4 w-4" />
                    </Button>
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </FadeContent>
      </section>
    </div>
  )
}
