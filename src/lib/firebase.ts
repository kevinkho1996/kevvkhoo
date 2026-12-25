import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { app } from './firebase-app'

// Initialize Auth
const auth = getAuth(app)
const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({
  prompt: 'select_account',
})

// Initialize Firestore
const db = getFirestore(app)

export { app, auth, googleProvider, db }
