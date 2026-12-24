'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { Locale, TRANSLATIONS, TranslationDict } from '@/lib/i18n'

const STORAGE_KEY = 'portfolio-locale'

interface LanguageContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: TranslationDict
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: 'en',
  setLocale: () => {},
  t: TRANSLATIONS.en,
})

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'en' || saved === 'id') {
        setLocaleState(saved)
        document.documentElement.lang = saved
      }
    } catch {
      // Ignore storage access errors
    }
  }, [])

  const setLocale = (nextLocale: Locale) => {
    setLocaleState(nextLocale)
    document.documentElement.lang = nextLocale
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLocale)
    } catch {
      // Ignore storage write errors
    }
  }

  return (
    <LanguageContext.Provider
      value={{ locale, setLocale, t: TRANSLATIONS[locale] }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
