'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Briefcase, Code2, Globe, GraduationCap, MapPin } from 'lucide-react'
import { db } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'
import { SiteIdentity } from '@/lib/data'
import SectionHeader from '@/components/SectionHeader/SectionHeader'
import FadeContent from '@/components/FadeContent/FadeContent'
import KevinPhoto from '@/components/images/profile.jpg'

interface AboutProps {
  initialData?: SiteIdentity
}

const KEY_HIGHLIGHTS = [
  {
    icon: GraduationCap,
    label: 'Education',
    primary: 'B.S. Computer Science',
    secondary: 'Universitas Ciputra',
  },
  {
    icon: MapPin,
    label: 'Location',
    primary: 'South Tangerang, Banten',
    secondary: 'Indonesia',
  },
  {
    icon: Globe,
    label: 'Languages',
    primary: 'Indonesian, English, German',
    secondary: 'Multilingual collaboration',
  },
  {
    icon: Code2,
    label: 'Core Focus',
    primary: 'Web & Mobile Frontend',
    secondary: 'Internal apps, UI systems & smooth UX',
  },
] as const

export default function About({ initialData }: AboutProps) {
  const [bio, setBio] = useState<string>(initialData?.bio || '')
  const [loading, setLoading] = useState(!initialData)

  useEffect(() => {
    if (initialData) return

    const fetchIdentity = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'site_config', 'identity'))

        if (docSnap.exists()) {
          setBio(docSnap.data().bio || '')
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

  return (
    <div>
      <section
        id="about"
        className="py-16 md:py-24 border-t border-border/80 scroll-mt-16"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr] gap-8 lg:gap-8 items-start">
          {/* Column 1: Heading, Bio & Editorial Curved Arrow */}
          <div className="md:col-span-1 flex flex-col">
            <SectionHeader
              eyebrow="About"
              title="About Me"
              className="mb-5"
            />

            <FadeContent
              yOffset={22}
              duration={650}
              delay={80}
              threshold={0.08}
            >
              <div className="min-h-[140px]">
                {loading ? (
                  <div className="space-y-3">
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-full" />
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-[90%]" />
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-[95%]" />
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-[80%]" />
                    <div className="h-4 bg-muted/50 rounded animate-pulse w-[85%] mt-4" />
                  </div>
                ) : (
                  <p className="text-sm sm:text-[15px] text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {bio}
                  </p>
                )}
              </div>
            </FadeContent>

            {/* Subtle Editorial Curved Arrow Accent (Desktop) */}
            <FadeContent
              yOffset={16}
              duration={700}
              delay={180}
              threshold={0.08}
              className="hidden lg:flex pt-6 pl-2"
            >
              <svg
                width="84"
                height="56"
                viewBox="0 0 88 64"
                fill="none"
                aria-hidden="true"
                className="text-muted-foreground/35"
              >
                <path
                  d="M6 58C18 30 44 16 80 12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M71 5L82 12L73 21"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </FadeContent>
          </div>

          {/* Column 2: Editorial Highlight Metric + Portrait Card */}
          <div className="md:col-span-1">
            <FadeContent
              yOffset={24}
              duration={650}
              delay={140}
              threshold={0.08}
            >
              <div className="rounded-3xl bg-muted/40 border border-border/70 p-6 flex flex-col gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="h-10 w-10 rounded-full bg-background border border-border/80 flex items-center justify-center text-foreground shadow-xs shrink-0">
                      <Briefcase className="h-4 w-4" />
                    </div>
                    <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                      FrontEnd Engineer
                    </span>
                  </div>

                  <div>
                    <p className="text-5xl sm:text-[3.5rem] font-light tracking-tight leading-none text-foreground tabular-nums">
                      5+
                    </p>
                    <p className="text-sm font-medium text-foreground mt-2">
                      Years of Experience
                    </p>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-1.5">
                      Crafting internal web and mobile applications focused on
                      clarity, performance, and everyday team efficiency.
                    </p>
                  </div>
                </div>

                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-border/60 bg-muted">
                  <Image
                    src={KevinPhoto}
                    alt="Kevin Kantona"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 340px"
                    className="object-cover object-[50%_14%] select-none"
                  />
                </div>
              </div>
            </FadeContent>
          </div>

          {/* Column 3: Structured Editorial Facts with Circular Icon Badges */}
          <div className="md:col-span-2 lg:col-span-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              {KEY_HIGHLIGHTS.map((item, index) => {
                const Icon = item.icon
                return (
                  <FadeContent
                    key={item.label}
                    yOffset={20}
                    duration={600}
                    delay={160 + index * 75}
                    threshold={0.08}
                  >
                    <div className="rounded-2xl border border-border/70 bg-background/60 hover:bg-muted/40 transition-colors p-4 flex items-start gap-3.5">
                      <div className="h-9 w-9 rounded-full bg-foreground text-background flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                          {item.label}
                        </p>
                        <p className="text-sm sm:text-[15px] font-semibold text-foreground mt-0.5 leading-snug">
                          {item.primary}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                          {item.secondary}
                        </p>
                      </div>
                    </div>
                  </FadeContent>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
