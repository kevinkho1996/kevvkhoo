'use client'

import { useEffect, useState } from 'react'
import { db } from '@/lib/firebase'
import { collection, onSnapshot } from 'firebase/firestore'
import { Skill } from '@/lib/data'
import SectionHeader from '@/components/SectionHeader/SectionHeader'
import FadeContent from '@/components/FadeContent/FadeContent'
import { Card, CardContent } from '@/components/ui/card'

interface SkillsProps {
  initialData?: Skill[]
}

export default function Skills({ initialData }: SkillsProps) {
  const [skills, setSkills] = useState<Skill[]>(initialData || [])
  const [loading, setLoading] = useState(!initialData)

  useEffect(() => {
    const q = collection(db, 'portfolio_skills')
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedSkills = snapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name as string,
      }))

      fetchedSkills.sort((a, b) => a.name.localeCompare(b.name))
      setSkills(fetchedSkills)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  return (
    <div>
      <section
        id="skills"
        className="py-16 md:py-24 border-t border-border/80 scroll-mt-16"
      >
        <SectionHeader
          eyebrow="Capabilities"
          title="Skills & Expertise"
          description="Core technologies and tools I use daily to craft fast, maintainable web and mobile products."
          rightSlot={
            skills.length > 0 ? (
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {skills.length} technologies
              </span>
            ) : undefined
          }
          className="mb-10"
        />

        {loading && skills.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="bg-muted/50 p-4 rounded-2xl animate-pulse h-16"
              />
            ))}
          </div>
        ) : skills.length === 0 ? (
          <div className="text-center text-muted-foreground py-12 rounded-3xl border border-dashed border-border">
            No skills found. Add some from the admin dashboard!
          </div>
        ) : (
          <FadeContent yOffset={22} duration={650} delay={60} threshold={0.08}>
            <Card className="rounded-3xl border-border/70 bg-card/90 shadow-xs py-0">
              <CardContent className="p-5 sm:p-7">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-3.5">
                  {skills.map((skill, index) => (
                    <FadeContent
                      key={skill.id}
                      yOffset={16}
                      duration={500}
                      delay={Math.min(index * 40, 320)}
                      threshold={0.08}
                    >
                      <div className="group flex items-center justify-between gap-2 rounded-2xl border border-border/60 bg-muted/35 hover:bg-muted/70 hover:border-foreground/25 transition-all duration-200 hover:-translate-y-0.5 px-4 py-3.5">
                        <p className="text-sm font-medium text-foreground truncate">
                          {skill.name}
                        </p>
                        <span className="text-[11px] font-mono tabular-nums text-muted-foreground/55 group-hover:text-muted-foreground transition-colors shrink-0">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </FadeContent>
                  ))}
                </div>
              </CardContent>
            </Card>
          </FadeContent>
        )}
      </section>
    </div>
  )
}
