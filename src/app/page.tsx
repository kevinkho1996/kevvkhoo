import { getImageProps } from 'next/image'
import { getHomePageData } from '@/lib/data'
import Profile from './profile/page'
import About from './about/page'
import ProjectsSection from '@/components/ProjectsSection'
import Skills from './skills/page'
import Contacts from './contacts/page'
import KevinCutout from '@/components/images/profile-cutout.png'

const TRANSPARENT_PIXEL =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

export const revalidate = 3600 // Revalidate every hour

export default async function Home() {
  const { identity, projects, skills } = await getHomePageData()
  const { props: cutoutImgProps } = getImageProps({
    src: KevinCutout,
    alt: identity.displayName || 'Kevin Kantona',
    fill: true,
    sizes: '(min-width: 1280px) 694px, (min-width: 1024px) 530px, 400px',
  })

  return (
    <div className="min-h-screen bg-background overflow-x-clip">
      <main className="container mx-auto px-4 sm:px-6 pt-0 pb-24 md:pb-12 max-w-6xl">
        {/* Shared Hero + About Me storytelling zone with sticky desktop cutout portrait */}
        <div className="grid grid-cols-1 md:grid-cols-[350px_1fr] lg:grid-cols-[440px_1fr] xl:grid-cols-[500px_1fr] md:gap-6 lg:gap-8 items-start">
          {/* Left scrolling column: Hero -> About Me */}
          <div className="relative z-10 min-w-0">
            <Profile
              initialData={identity}
              projectsCount={projects.length}
              hideDesktopPortrait
            />
            <About initialData={identity} />
          </div>

          {/* Right sticky cutout portrait column (Tablet & Desktop >= 768px) */}
          <div className="hidden md:block self-stretch pointer-events-none">
            <div className="sticky top-16 h-[calc(100svh-4rem)] flex items-end justify-end">
              <div className="w-full flex justify-end animate-hero-portrait">
                <div className="relative md:w-[400px] lg:w-[530px] xl:w-auto xl:h-[calc(100svh-7.5rem)] xl:max-h-[660px] xl:min-h-[540px] md:translate-x-8 lg:translate-x-12 xl:translate-x-24 aspect-[1024/974] shrink-0">
                  {/* Soft editorial backdrop glow */}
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
                  {/* Seamless bottom fade into canvas */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-background via-background/55 to-transparent pointer-events-none"
                  />
                  {/* LCP-safe editorial fade-in veil (img stays opacity: 1 from frame 0) */}
                  <div
                    aria-hidden="true"
                    className="absolute -inset-4 bg-background pointer-events-none animate-hero-veil"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <ProjectsSection initialData={projects} maxItems={6} showViewAll />
        <Skills initialData={skills} />
        <Contacts />
      </main>
    </div>
  )
}
