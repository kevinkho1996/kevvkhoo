'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Project as ProjectType } from '@/lib/data'
import { sanitizeExternalUrl } from '@/lib/utils'
import SectionHeader from '@/components/SectionHeader/SectionHeader'
import FadeContent from '@/components/FadeContent/FadeContent'
import { useLanguage } from '@/components/language-provider'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface ProjectsSectionProps {
  initialData?: ProjectType[]
  maxItems?: number
  showViewAll?: boolean
  standalone?: boolean
}

function getHostname(url?: string): string | null {
  const safeUrl = sanitizeExternalUrl(url)
  if (!safeUrl) return null
  try {
    return new URL(safeUrl).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

function getThumbnailSrc(project: ProjectType): string | null {
  const safeImageUrl = sanitizeExternalUrl(project.imageUrl)
  if (safeImageUrl) {
    return safeImageUrl
  }
  const safeProjectUrl = sanitizeExternalUrl(project.url)
  if (safeProjectUrl) {
    return `https://s0.wp.com/mshots/v1/${encodeURIComponent(safeProjectUrl)}?w=640&h=400`
  }
  return null
}

function ProjectPreview({
  project,
  displaySubtitle,
}: {
  project: ProjectType
  displaySubtitle: string
}) {
  const src = getThumbnailSrc(project)
  const hostname = getHostname(project.url)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
    const img = imgRef.current
    if (img && img.complete) {
      if (img.naturalWidth > 0) {
        setLoaded(true)
      } else {
        setFailed(true)
      }
    } else {
      setLoaded(false)
    }
  }, [src])

  const showImage = Boolean(src) && !failed

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-muted/60 border border-border/70">
      {showImage && !loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-muted/70 animate-pulse"
        />
      )}

      {showImage && src ? (
        <img
          ref={imgRef}
          src={src}
          alt={`${project.title} website preview`}
          width={640}
          height={400}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover object-top transition-all duration-500 ease-out group-hover:scale-[1.03] ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="h-full w-full flex flex-col justify-between p-4 bg-gradient-to-br from-muted/80 via-muted/40 to-background">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-border" />
            <span className="h-2 w-2 rounded-full bg-border" />
            <span className="h-2 w-2 rounded-full bg-border" />
            {hostname && (
              <span className="ml-2 text-[10px] text-muted-foreground truncate">
                {hostname}
              </span>
            )}
          </div>
          <div className="my-auto text-center px-2">
            <p className="text-xl font-semibold tracking-tight text-foreground/80">
              {project.title}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {displaySubtitle}
            </p>
          </div>
          <div className="h-2" />
        </div>
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors duration-300 pointer-events-none"
      />

      {sanitizeExternalUrl(project.url) && (
        <div
          aria-hidden="true"
          className="hidden md:flex absolute inset-0 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        >
          <span className="h-11 w-11 rounded-full bg-foreground text-background flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </div>
      )}
    </div>
  )
}

export default function ProjectsSection({
  initialData,
  maxItems,
  showViewAll = false,
  standalone = false,
}: ProjectsSectionProps) {
  const { locale, t } = useLanguage()
  const [fetchedProjects, setFetchedProjects] = useState<ProjectType[]>([])
  const [loading, setLoading] = useState(initialData === undefined)

  useEffect(() => {
    if (initialData !== undefined) return

    let unsubscribe: (() => void) | undefined
    let cancelled = false

    void Promise.all([
      import('@/lib/firebase'),
      import('firebase/firestore'),
    ]).then(([{ db }, { collection, onSnapshot }]) => {
      if (cancelled) return
      const q = collection(db, 'portfolio_projects')
      unsubscribe = onSnapshot(q, (snapshot) => {
        const nextProjects = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as ProjectType[]

        nextProjects.sort((a, b) => a.title.localeCompare(b.title))
        setFetchedProjects(nextProjects)
        setLoading(false)
      })
    })

    return () => {
      cancelled = true
      unsubscribe?.()
    }
  }, [initialData])

  const projects = initialData ?? fetchedProjects
  const isLoading = initialData === undefined && loading

  const hasLimit = typeof maxItems === 'number' && maxItems > 0
  const displayedProjects = hasLimit ? projects.slice(0, maxItems) : projects
  const hasMore = hasLimit && projects.length > maxItems
  const CardHeading = standalone ? 'h2' : 'h3'

  return (
    <div>
      <section
        id="projects"
        className={
          standalone
            ? 'py-6 md:py-12 scroll-mt-16'
            : 'py-16 md:py-24 border-t border-border/80 scroll-mt-16'
        }
      >
        {standalone && (
          <div className="mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group"
            >
              <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
              <span>{t.projects.backToHome}</span>
            </Link>
          </div>
        )}

        <SectionHeader
          eyebrow={standalone ? t.projects.allEyebrow : t.projects.eyebrow}
          title={standalone ? t.projects.allTitle : t.projects.title}
          description={
            standalone ? t.projects.allDescription : t.projects.description
          }
          as={standalone ? 'h1' : 'h2'}
          rightSlot={
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {projects.length}{' '}
              {projects.length === 1 ? t.projects.singular : t.projects.plural}
            </span>
          }
          className="mb-10"
        />

        {isLoading && projects.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-3">
                <div className="aspect-[16/10] w-full rounded-2xl bg-muted/50 animate-pulse" />
                <div className="h-5 w-1/2 rounded bg-muted/50 animate-pulse" />
                <div className="h-4 w-1/3 rounded bg-muted/40 animate-pulse" />
              </div>
            ))}
          </div>
        ) : displayedProjects.length === 0 ? (
          <div className="text-center text-muted-foreground py-12 rounded-3xl border border-dashed border-border">
            {t.projects.empty}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 auto-rows-fr">
              {displayedProjects.map((project, index) => {
                const safeProjectUrl = sanitizeExternalUrl(project.url)
                const displaySubtitle =
                  locale === 'id' &&
                  project.subtitleId &&
                  project.subtitleId.trim().length > 0
                    ? project.subtitleId
                    : project.subtitle

                const cardContent = (
                  <Card className="h-full rounded-3xl border-border/70 bg-card/90 hover:border-foreground/25 hover:shadow-md transition-all duration-300 hover:-translate-y-1 p-3.5 gap-0 shadow-xs group">
                    <ProjectPreview
                      project={project}
                      displaySubtitle={displaySubtitle}
                    />

                    <div className="px-1.5 pt-4 pb-1.5 flex items-start justify-between gap-3 flex-1">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <CardHeading className="text-base sm:text-lg font-semibold tracking-tight text-foreground truncate">
                            {project.title}
                          </CardHeading>
                          {project.date && (
                            <span className="text-[11px] text-muted-foreground shrink-0">
                              · {project.date}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                          {displaySubtitle}
                        </p>
                      </div>

                      {safeProjectUrl && (
                        <span
                          aria-hidden="true"
                          className="h-8 w-8 rounded-full border border-border/80 bg-background text-muted-foreground group-hover:bg-foreground group-hover:text-background group-hover:border-foreground transition-colors flex items-center justify-center shrink-0 mt-0.5"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                  </Card>
                )

                return (
                  <FadeContent
                    key={project.id}
                    yOffset={24}
                    duration={600}
                    delay={Math.min(index * 90, 360)}
                    threshold={0.08}
                    className="h-full"
                  >
                    {safeProjectUrl ? (
                      <a
                        href={safeProjectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block h-full outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-3xl"
                      >
                        {cardContent}
                      </a>
                    ) : (
                      <div className="block h-full">{cardContent}</div>
                    )}
                  </FadeContent>
                )
              })}
            </div>

            {showViewAll && hasMore && (
              <div className="mt-10 flex justify-center">
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full px-6 h-11 cursor-pointer group"
                >
                  <Link href="/projects">
                    <span>
                      {t.projects.viewAll} ({projects.length})
                    </span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
