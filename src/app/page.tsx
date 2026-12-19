import { getHomePageData } from '@/lib/data'
import Profile from './profile/page'
import About from './about/page'
import Projects from './projects/page'
import Skills from './skills/page'
import Contacts from './contacts/page'

export const revalidate = 3600 // Revalidate every hour

export default async function Home() {
  const { identity, projects, skills } = await getHomePageData()

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 sm:px-6 pt-0 pb-24 md:pb-12 max-w-6xl">
        <Profile initialData={identity} projectsCount={projects.length} />
        <About initialData={identity} />
        <Projects initialData={projects} />
        <Skills initialData={skills} />
        <Contacts />
      </main>
    </div>
  )
}
