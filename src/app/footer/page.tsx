'use client'

import { usePathname, useRouter } from 'next/navigation'
import { ArrowUp, Github, Linkedin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'

export default function Footer() {
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useLanguage()
  if (pathname?.startsWith('/admin')) return null

  const footerLinks = [
    { id: 'profile', label: t.nav.home },
    { id: 'about', label: t.nav.about },
    { id: 'projects', label: t.nav.projects },
    { id: 'skills', label: t.nav.skills },
    { id: 'contacts', label: t.nav.contact },
  ] as const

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
      return
    }
    const element = document.getElementById(targetId)
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 64
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
    }
  }

  const handleBackToTop = (e: React.MouseEvent) => {
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const getSectionHref = (targetId: string) =>
    pathname === '/'
      ? `#${targetId}`
      : targetId === 'profile'
        ? '/'
        : `/#${targetId}`

  return (
    <footer className="bg-foreground text-background pt-12 pb-24 md:py-12">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        {/* Top Row: Quick Navigation + Brand/Domain & Socials */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-background/15">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5"
          >
            {footerLinks.map((item) => (
              <a
                key={item.id}
                href={getSectionHref(item.id)}
                onClick={(e) => handleScroll(e, item.id)}
                className="text-sm text-background/70 hover:text-background transition-colors cursor-pointer"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://kevinkantona.com"
              className="text-xl sm:text-2xl font-light tracking-tight text-background hover:text-background/85 transition-colors"
            >
              kevinkantona.com
            </a>

            <div className="flex items-center gap-1.5">
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full text-background/75 hover:text-background hover:bg-background/10 cursor-pointer"
              >
                <a
                  href="https://github.com/kevinkho1996"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                >
                  <Github className="h-4 w-4" />
                </a>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full text-background/75 hover:text-background hover:bg-background/10 cursor-pointer"
              >
                <a
                  href="https://linkedin.com/in/kevinkantona"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Row: Copyright + Back to Top */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-background/60">
          <p>
            © {new Date().getFullYear()} Kevin Kantona Perdana. {t.footer.rights}
          </p>
          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex items-center gap-1.5 text-background/70 hover:text-background transition-colors cursor-pointer group"
          >
            <span>{t.footer.backToTop}</span>
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  )
}
