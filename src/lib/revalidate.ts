import { auth } from './firebase'

export type RevalidatablePath = '/' | '/projects'

/**
 * Triggers on-demand ISR cache revalidation for public portfolio routes
 * using the currently authenticated admin's Firebase ID token.
 */
export async function revalidatePortfolioPaths(
  paths: RevalidatablePath[] = ['/'],
): Promise<boolean> {
  try {
    const currentUser = auth.currentUser
    if (!currentUser) return false

    const idToken = await currentUser.getIdToken()
    const response = await fetch('/api/revalidate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ paths }),
    })

    if (!response.ok) {
      console.error('Failed to revalidate portfolio paths:', response.status)
      return false
    }

    return true
  } catch (error) {
    console.error('Error triggering portfolio revalidation:', error)
    return false
  }
}
