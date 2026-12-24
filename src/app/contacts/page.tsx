'use client'

import { useRef, useState } from 'react'
import {
  ArrowUpRight,
  Gauge,
  Layers,
  Loader2,
  Send,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { db } from '@/lib/firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import SectionHeader from '@/components/SectionHeader/SectionHeader'
import FadeContent from '@/components/FadeContent/FadeContent'

const VALUE_PILLARS = [
  {
    icon: Layers,
    title: 'Future-Proof Solutions',
    description:
      'Scalable architecture built with modern frameworks to grow alongside your product.',
  },
  {
    icon: Gauge,
    title: 'Performance First',
    description:
      'Optimized for smooth interactions, fast load times, SEO, and accessibility.',
  },
  {
    icon: Sparkles,
    title: 'User-Centric Design',
    description:
      'Interfaces crafted with clarity and real-world usability at the center.',
  },
] as const

export default function Contacts() {
  const nameInputRef = useRef<HTMLInputElement | null>(null)
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({ ...form, [e.target.id]: e.target.value })
  }

  const handleFocusForm = () => {
    nameInputRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true })
    }, 350)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.name || !form.email || !form.message) {
      setStatus({
        type: 'error',
        message: 'Please fill in all required fields.',
      })
      return
    }

    setIsLoading(true)
    setStatus(null)

    try {
      await addDoc(collection(db, 'client_messages'), {
        ...form,
        createdAt: serverTimestamp(),
      })

      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      }).catch((err) => console.error('Notification error:', err))

      setForm({ name: '', email: '', subject: '', message: '' })
      setStatus({
        type: 'success',
        message: 'Message sent successfully! I will get back to you soon.',
      })
    } catch (error) {
      console.error('Error adding document: ', error)
      setStatus({
        type: 'error',
        message: 'Failed to send message. Please try again later.',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <section
        id="contacts"
        className="py-16 md:py-24 border-t border-border/80 scroll-mt-16 space-y-12 md:space-y-16"
      >
        {/* High-Contrast Editorial CTA Banner (inspired by mockup) */}
        <FadeContent yOffset={24} duration={650} threshold={0.1}>
          <div className="relative overflow-hidden rounded-3xl bg-foreground text-background px-6 py-10 sm:px-10 sm:py-12 md:px-12 md:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-background/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-background/5 blur-3xl"
            />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-background/65">
                  <span className="h-1.5 w-1.5 rounded-full bg-background/70" />
                  <span>Collaboration</span>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-[2.75rem] font-light tracking-[-0.03em] leading-[1.08]">
                  Got a Vision? Let&apos;s Bring It to Life.
                </h2>
                <p className="text-sm sm:text-base text-background/75 leading-relaxed max-w-xl">
                  Always excited to collaborate on impactful web and mobile
                  products. Reach out and let&apos;s build something thoughtful
                  together.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  type="button"
                  onClick={handleFocusForm}
                  className="rounded-full px-6 bg-background text-foreground hover:bg-background/90 cursor-pointer"
                >
                  <span>Start a Conversation</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
                <a
                  href="https://www.linkedin.com/in/kevinkantona/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full px-6 border-background/25 bg-transparent text-background hover:bg-background/10 hover:text-background cursor-pointer"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </FadeContent>

        {/* 2-Column Contact Details + Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Header + Value Pillars */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <SectionHeader
              eyebrow="Contact"
              title="Get In Touch"
              description="Have a project that needs frontend leadership, or simply want to connect? Send a message directly using the form."
              className="mb-2"
            />

            <div className="space-y-3.5">
              {VALUE_PILLARS.map((pillar, index) => {
                const Icon = pillar.icon
                return (
                  <FadeContent
                    key={pillar.title}
                    yOffset={20}
                    duration={600}
                    delay={80 + index * 75}
                    threshold={0.08}
                  >
                    <div className="flex items-start gap-3.5 rounded-2xl border border-border/70 bg-background/60 hover:bg-muted/40 transition-colors p-4 group">
                      <div className="h-9 w-9 rounded-full bg-foreground text-background flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm sm:text-[15px] font-semibold text-foreground leading-snug">
                          {pillar.title}
                        </p>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-0.5">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  </FadeContent>
                )
              })}
            </div>
          </div>

          {/* Right Column: Editorial Contact Form Card */}
          <div className="lg:col-span-7">
            <FadeContent
              yOffset={24}
              duration={650}
              delay={140}
              threshold={0.08}
            >
              <Card className="rounded-3xl border-border/70 bg-card/95 shadow-xs py-0">
                <CardContent className="p-6 sm:p-8">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="name"
                          className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground"
                        >
                          Name *
                        </label>
                        <input
                          ref={nameInputRef}
                          id="name"
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring transition-shadow"
                          placeholder="Your Name"
                          value={form.name}
                          onChange={handleChange}
                          disabled={isLoading}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="email"
                          className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground"
                        >
                          Email *
                        </label>
                        <input
                          id="email"
                          type="email"
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring transition-shadow"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={handleChange}
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="subject"
                        className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground"
                      >
                        Subject
                      </label>
                      <input
                        id="subject"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring transition-shadow"
                        placeholder="What is this about?"
                        value={form.subject}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="message"
                        className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground"
                      >
                        Message *
                      </label>
                      <textarea
                        id="message"
                        rows={4}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring transition-shadow resize-none"
                        placeholder="Tell me about your project or idea..."
                        value={form.message}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                    </div>

                    {status && (
                      <div
                        className={`p-3.5 rounded-xl text-sm ${
                          status.type === 'success'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            : 'bg-destructive/10 text-destructive border border-destructive/20'
                        }`}
                      >
                        {status.message}
                      </div>
                    )}

                    <Button
                      className="w-full rounded-full h-11 cursor-pointer"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Message</span>
                          <Send className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </FadeContent>
          </div>
        </div>
      </section>
    </div>
  )
}
