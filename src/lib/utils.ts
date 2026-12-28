import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Simple XSS sanitiser – strips angle brackets to prevent tag injection.
 */
export function sanitizeHTML(str: string): string {
  return str.replace(/[<>]/g, '')
}

/**
 * Validates and normalizes an external HTTP(S) URL.
 * Rejects dangerous protocols such as javascript:, data:, vbscript:, or file:.
 */
export function sanitizeExternalUrl(url?: string | null): string | null {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null
    }
    return parsed.toString()
  } catch {
    return null
  }
}

/** Tailwind class merging helper */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
