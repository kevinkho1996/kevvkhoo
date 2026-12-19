'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes'

function TimeBasedThemeSync() {
  const { setTheme } = useTheme()

  React.useEffect(() => {
    const applyThemeByTime = () => {
      const hour = new Date().getHours()
      const isDaytime = hour >= 6 && hour < 18
      setTheme(isDaytime ? 'light' : 'dark')
    }

    applyThemeByTime()
    const intervalId = window.setInterval(applyThemeByTime, 60_000)
    return () => window.clearInterval(intervalId)
  }, [setTheme])

  return null
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      <TimeBasedThemeSync />
      {children}
    </NextThemesProvider>
  )
}
