import { createPrivateKey } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getDatabase } from 'firebase-admin/database'

const appName = 'techalfa-registration'
const serviceAccountVariables = ['FIREBASE_SERVICE_ACCOUNT_JSON', 'GOOGLE_APPLICATION_CREDENTIALS']
let registrationApp
let registrationDatabase

function configurationError(variables, reason = 'is missing or invalid') {
  const uniqueVariables = [...new Set(variables)]
  const error = new Error(`Firebase registration database configuration ${reason}: ${uniqueVariables.join(', ')}.`)
  error.statusCode = 503
  error.code = 'FIREBASE_REGISTRATION_CONFIG'
  error.variables = uniqueVariables
  error.publicMessage = `Registration database is not configured on the API. Check these backend environment variables: ${uniqueVariables.join(', ')}.`
  return error
}

function getServiceAccount() {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim()
  const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim()
  if (!serviceAccountJson && !credentialsPath) {
    throw configurationError(serviceAccountVariables, 'are missing')
  }

  let credentialJson = serviceAccountJson
  let sourceVariable = 'FIREBASE_SERVICE_ACCOUNT_JSON'
  if (!credentialJson) {
    sourceVariable = 'GOOGLE_APPLICATION_CREDENTIALS'
    try {
      credentialJson = readFileSync(resolve(credentialsPath), 'utf8')
    } catch {
      throw configurationError([sourceVariable], 'does not point to a readable service-account JSON file')
    }
  }

  let serviceAccount
  try {
    serviceAccount = JSON.parse(credentialJson)
  } catch {
    throw configurationError([sourceVariable])
  }

  if (
    !serviceAccount
    || typeof serviceAccount !== 'object'
    || Array.isArray(serviceAccount)
    || typeof serviceAccount.project_id !== 'string'
    || typeof serviceAccount.client_email !== 'string'
    || typeof serviceAccount.private_key !== 'string'
    || !serviceAccount.project_id.trim()
    || !serviceAccount.client_email.trim()
    || !serviceAccount.private_key.trim()
  ) {
    throw configurationError([sourceVariable])
  }

  const privateKey = serviceAccount.private_key
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\r\n/g, '\n')
  try {
    createPrivateKey(privateKey)
  } catch {
    throw configurationError([sourceVariable])
  }

  return {
    serviceAccount:{ ...serviceAccount, private_key:privateKey },
    sourceVariable,
  }
}

function getDatabaseUrl() {
  const value = process.env.FIREBASE_DATABASE_URL?.trim()
  if (!value) throw configurationError(['FIREBASE_DATABASE_URL'], 'is missing')

  let url
  try {
    url = new URL(value)
  } catch {
    throw configurationError(['FIREBASE_DATABASE_URL'])
  }

  const localEmulator = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (
    (url.protocol !== 'https:' && !(localEmulator && url.protocol === 'http:'))
    || !url.hostname
    || url.username
    || url.password
    || url.pathname !== '/'
    || url.search
    || url.hash
  ) {
    throw configurationError(['FIREBASE_DATABASE_URL'])
  }

  return url.origin
}

function getFirebaseConfiguration() {
  const missingVariables = [
    !process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim()
      && !process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim()
      && serviceAccountVariables,
    !process.env.FIREBASE_DATABASE_URL?.trim() && 'FIREBASE_DATABASE_URL',
  ].flat().filter(Boolean)
  if (missingVariables.length) throw configurationError(missingVariables, 'is missing')

  const { serviceAccount, sourceVariable } = getServiceAccount()
  const databaseURL = getDatabaseUrl()
  return { serviceAccount, databaseURL, sourceVariable }
}

export function getFirebaseAdminApp() {
  if (registrationApp) return registrationApp

  const { serviceAccount, databaseURL, sourceVariable } = getFirebaseConfiguration()
  const existingApp = getApps().find(app => app.name === appName)
  if (existingApp) {
    registrationApp = existingApp
    return registrationApp
  }

  try {
    registrationApp = initializeApp({
      credential:cert(serviceAccount),
      databaseURL,
    }, appName)
  } catch {
    throw configurationError([
      sourceVariable,
      'FIREBASE_DATABASE_URL',
    ])
  }

  return registrationApp
}

export function getFirebaseAdminDatabase() {
  if (registrationDatabase) return registrationDatabase
  registrationDatabase = getDatabase(getFirebaseAdminApp())
  return registrationDatabase
}

export async function verifyFirebaseAdminAccess(idToken) {
  let decodedToken
  try {
    decodedToken = await getAuth(getFirebaseAdminApp()).verifyIdToken(idToken, true)
  } catch (error) {
    if ([
      'auth/argument-error',
      'auth/invalid-id-token',
      'auth/id-token-expired',
      'auth/id-token-revoked',
      'auth/user-disabled',
      'auth/user-not-found',
    ].includes(error.code)) return false
    if (error.statusCode) throw error
    console.error('Firebase admin ID token verification failed:', error.code || error.message)
    const unavailableError = new Error('Firebase admin access verification is unavailable.')
    unavailableError.statusCode = 503
    unavailableError.code = 'FIREBASE_ADMIN_AUTH_UNAVAILABLE'
    unavailableError.publicMessage = 'Admin access verification is temporarily unavailable.'
    throw unavailableError
  }

  try {
    const snapshot = await getFirebaseAdminDatabase().ref(`admins/${decodedToken.uid}`).once('value')
    return snapshot.val() === true
  } catch (error) {
    console.error('Firebase admin authorization lookup failed:', error.code || error.message)
    const unavailableError = new Error('Firebase admin authorization lookup is unavailable.')
    unavailableError.statusCode = 503
    unavailableError.code = 'FIREBASE_ADMIN_AUTH_UNAVAILABLE'
    unavailableError.publicMessage = 'Admin access verification is temporarily unavailable.'
    throw unavailableError
  }
}

export function getFirebaseAdminStatus() {
  try {
    getFirebaseAdminDatabase()
    return {
      status:'configured',
      database:'configured',
      missingVariables:[],
    }
  } catch (error) {
    const variables = error.variables || [
      ...serviceAccountVariables,
      'FIREBASE_DATABASE_URL',
    ]
    return {
      status:'unavailable',
      database:'unavailable',
      missingVariables:variables,
    }
  }
}

export async function checkFirebaseAdminReadiness(services = {}) {
  const configuration = getFirebaseAdminStatus()
  if (configuration.status !== 'configured') return configuration

  const database = services.database || getFirebaseAdminDatabase()
  const [databaseResult] = await Promise.allSettled([
    database.ref('admins').limitToFirst(1).once('value'),
  ])
  const databaseStatus = databaseResult.status === 'fulfilled' ? 'ready' : 'unavailable'

  return {
    status:databaseStatus === 'ready' ? 'ready' : 'unavailable',
    database:databaseStatus,
    missingVariables:[],
    unavailableServices:databaseStatus === 'unavailable' ? ['database'] : [],
  }
}
