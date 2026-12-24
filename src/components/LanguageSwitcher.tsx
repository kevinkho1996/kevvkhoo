'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useLanguage } from '@/components/language-provider'
import { Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface LanguageSwitcherProps {
  variant?: 'default' | 'glass'
  className?: string
}

const LOCALES: ReadonlyArray<{
  code: Locale
  label: string
  ariaLabel: string
}> = [
  { code: 'en', label: 'EN', ariaLabel: 'EN — English' },
  { code: 'id', label: 'ID', ariaLabel: 'ID — Bahasa Indonesia' },
]

export default function LanguageSwitcher({
  variant = 'default',
  className,
}: LanguageSwitcherProps) {
  const { locale, setLocale } = useLanguage()
  const prefersReducedMotion = useReducedMotion()

  const isGlass = variant === 'glass'

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        'relative grid grid-cols-2 items-center rounded-full p-0.5 select-none isolate',
        isGlass
          ? 'border border-white/25 bg-black/30 backdrop-blur-md text-[10px] font-medium shadow-xs'
          : 'border border-border/80 bg-muted/60 text-[11px] font-medium',
        className,
      )}
    >
      {/* Single persistent sliding thumb for clean horizontal motion without layout distortion */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ x: locale === 'en' ? '0%' : '100%' }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                type: 'spring',
                stiffness: 420,
                damping: 34,
                mass: 0.8,
              }
        }
        className={cn(
          'pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full shadow-xs z-0',
          isGlass ? 'bg-white' : 'bg-foreground',
        )}
      />

      {LOCALES.map((item) => {
        const isActive = locale === item.code
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLocale(item.code)}
            aria-pressed={isActive}
            aria-label={item.ariaLabel}
            className={cn(
              'relative z-10 min-w-[2rem] px-2.5 py-1 rounded-full text-center cursor-pointer transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isGlass
                ? isActive
                  ? 'text-neutral-950'
                  : 'text-white/90 hover:text-white'
                : isActive
                  ? 'text-background'
                  : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
