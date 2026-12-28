# Kevin Kantona — Personal Portfolio & CMS

Personal portfolio website for **Kevin Kantona Perdana** — Software Engineer Frontend & Tech Lead — built with Next.js App Router, Tailwind CSS v4, and Firebase Firestore, including a built-in `/admin` dashboard to manage profile identity, projects, skills, and client messages.

- **Live Site**: [https://kevinkantona.com](https://kevinkantona.com)
- **LinkedIn**: [linkedin.com/in/kevinkantona](https://www.linkedin.com/in/kevinkantona/)
- **GitHub**: [github.com/kevinkho1996](https://github.com/kevinkho1996)

---

## Features

- **Editorial Responsive Hero & Sticky Cutout Storytelling**
  - **Desktop & Tablet (`>= 768px`)**: Full-screen editorial layout featuring a towering transparent cutout portrait (`position: sticky`) that stays pinned across **Hero → About Me** and exits cleanly before **Projects**.
  - **Phone & Foldables (`< 768px`)**: Full-bleed edge-to-edge studio portrait cover (`100svh`) with centered editorial typography, auto-hiding top header on Hero (glides into view on scroll to **About Me**), and a thumb-friendly **Floating Bottom Pill Bar** — tuned for standard phones, Samsung Galaxy Z Fold, and Surface Duo.
- **Smooth GPU-Composited Animations**
  - rAF-powered, anti-jitter `DecryptedText` intro animation with invisible ghost-sizer layout locking.
  - Scroll-triggered `FadeContent` & `SectionHeader` reveals with `IntersectionObserver`, `translate3d` GPU compositing, and `prefers-reduced-motion` support.
- **Auto Time-Based Theme**
  - Automatically switches between **Light Mode** (`06:00–17:59`) and **Dark Mode** (`18:00–05:59`) based on the visitor's local clock.
- **Latest Works with Live Website Thumbnail Previews**
  - Automatically generates live website preview thumbnails from each project's `url` (with cached-image hydration handling and graceful wireframe fallback), plus optional `imageUrl` override from `/admin/projects`.
- **SSR Prefetch + Real-Time Firestore Sync**
  - Server-side parallel prefetch (`getHomePageData`) for `identity`, `projects`, and `skills` with ISR (`revalidate = 3600`) plus live Firestore updates.
- **Contact Form with Email Notification**
  - Stores incoming messages in Firestore (`client_messages`) and dispatches email alerts via `/api/contact` using the Resend API.
- **Built-In Admin Dashboard (`/admin`)**
  - Google SSO authentication (`Firebase Auth`) with dedicated views for Identity Profile, Project Registry, Tech Matrix (Skills), and Client Messages.
- **SEO Ready**
  - Structured JSON-LD (`Person` + `WebSite` with `alternateName`), Open Graph & Twitter metadata, canonical URLs, and native Next.js `/sitemap.xml` & `/robots.txt`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5 |
| Styling & UI | Tailwind CSS v4, Radix UI Slot, CVA, Lucide Icons, `next-themes` |
| Animations | Custom GPU `FadeContent` (`IntersectionObserver`), Framer Motion, GSAP |
| Backend & CMS | Firebase Firestore, Firebase Auth (Google SSO), Firebase Analytics |
| Email & Monitoring | Resend API (`/api/contact`), Vercel Speed Insights |

---

## Project Structure

```text
src/
├── app/
│   ├── about/page.tsx          # About Me personal editorial note card
│   ├── admin/                  # Protected CMS dashboard (identity, projects, tech, messages)
│   ├── api/contact/route.ts    # Resend email notification endpoint
│   ├── contacts/page.tsx       # High-contrast CTA banner & contact form
│   ├── footer/page.tsx         # Minimalist high-contrast footer
│   ├── header/page.tsx         # Sticky desktop nav, auto-reveal mobile header & floating pill bar
│   ├── profile/page.tsx        # Editorial Hero (desktop cutout / mobile full-bleed studio cover)
│   ├── projects/page.tsx       # Latest Works grid with live thumbnail previews
│   ├── skills/page.tsx         # Skills & Expertise indexed editorial grid
│   ├── layout.tsx              # Root layout, SEO metadata, JSON-LD schema & ThemeProvider
│   ├── page.tsx                # Home page (SSR prefetch + shared Hero/About sticky layout)
│   ├── robots.ts               # Native /robots.txt generator
│   └── sitemap.ts              # Native /sitemap.xml generator
├── components/
│   ├── AnimatedContent/        # Scoped GSAP ScrollTrigger wrapper
│   ├── DecryptedText/          # rAF-optimized anti-jitter text scramble
│   ├── FadeContent/            # GPU-composited scroll fade-in wrapper
│   ├── SectionHeader/          # Reusable scroll fade-in section heading
│   ├── images/                 # Cutout, mobile studio cover, and profile portraits
│   ├── ui/                     # Reusable Button, Badge, and Card primitives
│   ├── AnalyticsTracker.tsx    # Firebase Analytics page-view tracker
│   └── theme-provider.tsx      # Time-based Light/Dark ThemeProvider
├── hooks/
│   └── useFirebaseTracker.ts   # Event tracking helper hook
└── lib/
    ├── data.ts                 # Server-side Firestore prefetch (identity, projects, skills)
    ├── firebase.ts             # Firebase App, Auth, Firestore & Analytics setup
    └── utils.ts                # Tailwind class merging utility (`cn`)
```

---

## Firestore Collections

| Collection / Document | Purpose | Key Fields |
| :--- | :--- | :--- |
| `site_config/identity` | Hero display name & About Me bio | `displayName`, `bio`, `updatedAt` |
| `portfolio_projects` | Portfolio items displayed in Latest Works | `title`, `subtitle`, `date`, `url?`, `imageUrl?`, `createdAt?` |
| `portfolio_skills` | Technology stack displayed in Skills & Expertise | `name`, `createdAt` |
| `client_messages` | Submissions from the Contact form | `name`, `email`, `subject`, `message`, `createdAt` |

---

## Environment Variables

Create a `.env.local` file in the project root with the following variables:

```env
# Firebase Client SDK
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=

# Admin & Contact Notifications
NEXT_PUBLIC_ADMIN_EMAIL=
CONTACT_RECIPIENT_EMAIL=
RESEND_API_KEY=

# Contact Form Anti-Spam & Rate Limiting (Recommended)
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
CONTACT_CHALLENGE_SECRET=
# Upstash Redis (supports either UPSTASH_REDIS_REST_* or Vercel Marketplace KV_REST_API_*)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run the local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local Next.js development server (Turbopack) |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint across the codebase |

---

## Deployment

This project is configured for zero-config deployment on **Vercel**. Connect the repository, add the environment variables above in Project Settings, and push to `main` to deploy automatically.
