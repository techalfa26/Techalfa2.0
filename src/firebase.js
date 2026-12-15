import { getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { get, getDatabase, ref } from 'firebase/database'

const env = import.meta.env || {}
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: env.VITE_FIREBASE_DATABASE_URL,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID,
}

const missingConfiguration = [
  ['apiKey', 'VITE_FIREBASE_API_KEY'],
  ['authDomain', 'VITE_FIREBASE_AUTH_DOMAIN'],
  ['databaseURL', 'VITE_FIREBASE_DATABASE_URL'],
  ['projectId', 'VITE_FIREBASE_PROJECT_ID'],
  ['messagingSenderId', 'VITE_FIREBASE_MESSAGING_SENDER_ID'],
  ['appId', 'VITE_FIREBASE_APP_ID'],
  ['measurementId', 'VITE_FIREBASE_MEASUREMENT_ID'],
].filter(([key]) => typeof firebaseConfig[key] !== 'string' || !firebaseConfig[key].trim())
  .map(([, variable]) => variable)

if (missingConfiguration.length) {
  throw new Error(`Firebase Web SDK configuration is missing: ${missingConfiguration.join(', ')}.`)
}

export const firebaseApp = getApps().find(app => app.name === '[DEFAULT]') || initializeApp(firebaseConfig)
export const auth = getAuth(firebaseApp)
export const database = getDatabase(firebaseApp)

export async function isAuthorizedAdmin(user) {
  if (!user?.uid || auth.currentUser?.uid !== user.uid) return false
  const snapshot = await get(ref(database, `admins/${user.uid}`))
  return snapshot.val() === true
}
