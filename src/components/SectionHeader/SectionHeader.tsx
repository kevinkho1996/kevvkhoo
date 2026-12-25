'use client'

import React, { ReactNode } from 'react'
import FadeContent from '@/components/FadeContent/FadeContent'
import { cn } from '@/lib/utils'

interface SectionHeaderProps {
  title: string
  eyebrow?: string
  description?: string
  rightSlot?: ReactNode
  align?: 'left' | 'center'
  as?: 'h1' | 'h2'
  className?: string
  titleClassName?: string
}

export default function SectionHeader({
  title,
  eyebrow,
  description,
  rightSlot,
  align = 'left',
  as = 'h2',
  className,
  titleClassName,
}: SectionHeaderProps) {
  const HeadingTag = as
  return (
    <FadeContent
      yOffset={20}
      duration={650}
      threshold={0.15}
      className={cn('mb-8', className)}
    >
      <div
        className={cn(
          'flex flex-col gap-2',
          align === 'center'
            ? 'items-center text-center'
            : 'sm:flex-row sm:items-end sm:justify-between',
        )}
      >
        <div className="space-y-2">
          {eyebrow && (
            <div
              className={cn(
                'inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground',
                align === 'center' && 'justify-center',
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-foreground/60" />
              <span>{eyebrow}</span>
            </div>
          )}
          <HeadingTag
            className={cn(
              'text-3xl font-bold tracking-tight text-foreground',
              titleClassName,
            )}
          >
            {title}
          </HeadingTag>
          {description && (
            <p className="max-w-xl text-sm md:text-base text-muted-foreground leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </FadeContent>
  )
}
