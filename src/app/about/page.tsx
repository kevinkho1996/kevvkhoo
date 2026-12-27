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
import { SiteIdentity } from '@/lib/data'
import SectionHeader from '@/components/SectionHeader/SectionHeader'
import FadeContent from '@/components/FadeContent/FadeContent'
import { useLanguage } from '@/components/language-provider'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface AboutProps {
  initialData?: SiteIdentity
}

const FACT_ICONS = {
  education: GraduationCap,
  location: MapPin,
  languages: Globe,
  focus: Code2,
} as const

export default function About({ initialData }: AboutProps) {
  const { locale, t } = useLanguage()
  const [fetchedIdentity, setFetchedIdentity] = useState<SiteIdentity | null>(
    null,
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

        if (docSnap.exists()) {
          const data = docSnap.data()
          setFetchedIdentity({
            displayName: data.displayName || 'Kevin Kantona',
            bio: data.bio || '',
            bioId: data.bioId || '',
          })
        } else {
          setFetchedIdentity({
            displayName: 'Kevin Kantona',
            bio: t.about.fallbackBio,
            bioId: '',
          })
        }
      } catch (error) {
        console.error('Error fetching bio:', error)
        setFetchedIdentity({
          displayName: 'Kevin Kantona',
          bio: t.about.fallbackBio,
          bioId: '',
        })
      } finally {
        setLoading(false)
      }
    }

    fetchIdentity()
  }, [initialData, t.about.fallbackBio])

  const identity = initialData ?? fetchedIdentity
  const bio = identity?.bio || ''
  const bioId = identity?.bioId || ''
  const displayName = identity?.displayName || 'Kevin Kantona'
  const isLoading = !initialData && loading

  const handleScrollToContacts = (e: React.MouseEvent) => {
    e.preventDefault()
    const element = document.getElementById('contacts')
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 64
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
    }
  }

  const activeBio =
    locale === 'id' && bioId.trim().length > 0
      ? bioId
      : bio || t.about.fallbackBio

  return (
    <div>
      <section
        id="about"
        className="py-16 md:py-24 border-t border-border/80 scroll-mt-16"
      >
        <SectionHeader
          eyebrow={t.about.eyebrow}
          title={t.about.title}
          description={t.about.description}
          className="mb-6"
        />

        <FadeContent yOffset={24} duration={650} delay={80} threshold={0.08}>
          <Card className="rounded-3xl border-border/70 bg-card/95 shadow-sm py-0 overflow-hidden">
            <CardContent className="p-6 sm:p-8 space-y-6">
              {/* Personal Letter Opening */}
              <div className="space-y-1">
                <p className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
                  {t.about.introPrefix} {displayName}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {t.about.roleSummary}
                </p>
              </div>

              {/* Bio from Firebase (auto-uses bioId when locale is 'id' and bioId is provided) */}
              <div className="min-h-[140px]">
                {isLoading ? (
                  <div className="space-y-3">
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-full" />
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-[90%]" />
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-[95%]" />
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-[80%]" />
                  </div>
                ) : (
                  <p className="text-sm sm:text-[15px] text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {activeBio}
                  </p>
                )}
              </div>

              {/* Compact Key Facts Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-5 border-t border-border/70">
                {t.about.facts.map((fact) => {
                  const Icon = FACT_ICONS[fact.key]
                  return (
                    <div
                      key={fact.key}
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
                  <span>{t.about.letsTalk}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Button>

                <div className="h-6 w-px bg-border/80 hidden sm:block" />

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground mr-1">
                    {t.about.letsConnect}
                  </span>
                  <Button
                    asChild
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <a
                      href="https://www.linkedin.com/in/kevinkantona/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                    >
                      <Linkedin aria-hidden="true" className="h-4 w-4" />
                    </a>
                  </Button>
                  <Button
                    asChild
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <a
                      href="https://github.com/kevinkho1996"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                    >
                      <Github aria-hidden="true" className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </FadeContent>
      </section>
    </div>
  )
}
