import type { Metadata } from 'next'
import { getProjects } from '@/lib/data'
import ProjectsSection from '@/components/ProjectsSection'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Complete portfolio of web and mobile projects built by Kevin Kantona Perdana.',
  alternates: {
    canonical: '/projects',
  },
}

export default async function ProjectsPage() {
  const projects = await getProjects()

  return (
    <div className="min-h-screen bg-background overflow-x-clip">
      <main className="container mx-auto px-4 sm:px-6 pt-20 md:pt-8 pb-24 md:pb-16 max-w-6xl">
        <ProjectsSection initialData={projects} standalone />
      </main>
    </div>
  )
}
