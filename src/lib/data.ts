import { db } from './firebase'
import { collection, doc, getDoc, getDocs, query } from 'firebase/firestore'

export interface Project {
  id: string
  title: string
  subtitle: string
  subtitleId?: string
  date: string
  bgColor: string
  textColor: string
  url?: string
  imageUrl?: string
}

export interface SiteIdentity {
  displayName: string
  bio: string
  bioId?: string
}

export interface Skill {
  id: string
  name: string
}

/**
 * Fetches all published portfolio projects (on the server).
 */
export async function getProjects(): Promise<Project[]> {
  try {
    const projectsSnap = await getDocs(
      query(collection(db, 'portfolio_projects')),
    )
    const projects = projectsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Project[]

    projects.sort((a, b) => a.title.localeCompare(b.title))
    return projects
  } catch (error) {
    console.error('Error fetching projects:', error)
    return []
  }
}

/**
 * Fetches all necessary data for the home page in one go (on the server).
 */
export async function getHomePageData() {
  try {
    // Run fetches in parallel for better performance
    const [identitySnap, projectsSnap, skillsSnap] = await Promise.all([
      getDoc(doc(db, 'site_config', 'identity')),
      getDocs(query(collection(db, 'portfolio_projects'))),
      getDocs(query(collection(db, 'portfolio_skills'))),
    ])

    const identity = identitySnap.exists()
      ? (identitySnap.data() as SiteIdentity)
      : { displayName: 'Kevin Kantona', bio: '' }

    const projects = projectsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Project[]

    // Sort projects by title ascending
    projects.sort((a, b) => a.title.localeCompare(b.title))

    const skills = skillsSnap.docs.map((doc) => ({
      id: doc.id,
      name: doc.data().name as string,
    }))

    skills.sort((a, b) => a.name.localeCompare(b.name))

    return {
      identity,
      projects,
      skills,
    }
  } catch (error) {
    console.error('Error fetching home page data:', error)
    return {
      identity: { displayName: 'Kevin Kantona', bio: '' },
      projects: [],
      skills: [],
    }
  }
}
