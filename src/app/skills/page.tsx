'use client'

import { useEffect, useState } from 'react'
import { db } from '@/lib/firebase'
import { collection, onSnapshot } from 'firebase/firestore'
import { Skill } from '@/lib/data'
import SectionHeader from '@/components/SectionHeader/SectionHeader'
import FadeContent from '@/components/FadeContent/FadeContent'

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
      <section id="skills" className="py-12 md:py-24 border-t scroll-mt-16">
        <SectionHeader title="Skills and Expertise" />

        {loading && skills.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="bg-muted/50 p-4 rounded-lg animate-pulse h-14"
              ></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {skills.map((skill, index) => (
              <FadeContent
                key={skill.id}
                yOffset={16}
                duration={500}
                delay={Math.min(index * 45, 360)}
                threshold={0.08}
              >
                <div className="bg-muted p-4 rounded-lg text-center shadow-sm">
                  <p className="font-medium">{skill.name}</p>
                </div>
              </FadeContent>
            ))}

            {skills.length === 0 && (
              <div className="col-span-full text-center text-muted-foreground py-8">
                No skills found. Add some from the admin dashboard!
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
