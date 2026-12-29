import type React from 'react'
import type { Metadata } from 'next'
import '@/app/globals.css'
import { Inter } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { LanguageProvider } from '@/components/language-provider'

import Header from './header/page'
import Footer from './footer/page'
import AnalyticsTracker from '@/components/AnalyticsTracker'
import { SpeedInsights } from '@vercel/speed-insights/next'

const inter = Inter({ subsets: ['latin'] })

const SITE_URL = 'https://kevinkantona.com'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Kevin Kantona | Software Engineering',
    template: '%s | Kevin Kantona',
  },
  description:
    'Official portfolio of Kevin Kantona Perdana, a Software Engineer Frontend & Tech Lead specializing in Next.js, React Native, and modern web and mobile applications.',
  keywords: [
    'Kevin Kantona',
    'Kevin Kantona Perdana',
    'Software Engineer',
    'Software Engineering',
    'Frontend Engineer',
    'Tech Lead',
    'Next.js Developer',
    'React Native Developer',
    'Portfolio Indonesia',
  ],
  authors: [{ name: 'Kevin Kantona Perdana', url: SITE_URL }],
  creator: 'Kevin Kantona Perdana',
  alternates: {
    canonical: '/',
  },
  verification: {
    google: 'pnBcDVO1uVCpetdMeRp2gwbb9s91_Q0drPES2EHnllw',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Kevin Kantona',
    title: 'Kevin Kantona | Software Engineering',
    description:
      'Official portfolio of Kevin Kantona Perdana, Software Engineer Frontend & Tech Lead building fast, maintainable web and mobile applications.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kevin Kantona | Software Engineering',
    description:
      'Official portfolio of Kevin Kantona Perdana, Software Engineer Frontend & Tech Lead.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <AnalyticsTracker />
        <SpeedInsights />
        {/* JSON-LD structured data for Person & WebSite entity recognition */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Person',
                  '@id': `${SITE_URL}/#person`,
                  name: 'Kevin Kantona Perdana',
                  alternateName: ['Kevin Kantona', 'Kevin Kantona Perdana'],
                  givenName: 'Kevin',
                  additionalName: 'Kantona',
                  familyName: 'Perdana',
                  url: SITE_URL,
                  sameAs: [
                    'https://github.com/kevinkho1996',
                    'https://www.linkedin.com/in/kevinkantona/',
                  ],
                  jobTitle: 'Software Engineer Frontend & Tech Lead',
                  alumniOf: {
                    '@type': 'CollegeOrUniversity',
                    name: 'Universitas Ciputra',
                  },
                  address: {
                    '@type': 'PostalAddress',
                    addressLocality: 'South Tangerang',
                    addressRegion: 'Banten',
                    addressCountry: 'ID',
                  },
                  knowsLanguage: ['Indonesian', 'English', 'German'],
                },
                {
                  '@type': 'WebSite',
                  '@id': `${SITE_URL}/#website`,
                  url: SITE_URL,
                  name: 'Kevin Kantona',
                  alternateName: 'Kevin Kantona Perdana',
                  publisher: {
                    '@id': `${SITE_URL}/#person`,
                  },
                },
              ],
            }).replace(/</g, '\\u003c'),
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <LanguageProvider>
            <Header />
            {children}
            <Footer />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
