import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

const variableNames = [
  'FIREBASE_SERVICE_ACCOUNT_JSON',
  'GOOGLE_APPLICATION_CREDENTIALS',
  'FIREBASE_DATABASE_URL',
]
const originalEnvironment = Object.fromEntries(variableNames.map(name => [name, process.env[name]]))
const { checkFirebaseAdminReadiness, getFirebaseAdminApp, getFirebaseAdminDatabase, getFirebaseAdminStatus } =
  await import('../src/config/firebaseAdmin.js')

function clearFirebaseEnvironment() {
  for (const name of variableNames) delete process.env[name]
}

function validFirebaseEnvironment({ databaseURL } = {}) {
  const { privateKey } = generateKeyPairSync('rsa', {
    modulusLength:2048,
    privateKeyEncoding:{ format:'pem', type:'pkcs8' },
    publicKeyEncoding:{ format:'pem', type:'spki' },
  })
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify({
    project_id:'techalfa-test',
    client_email:'firebase-adminsdk-test@techalfa-test.iam.gserviceaccount.com',
    private_key:privateKey.replace(/\n/g, '\\n'),
  })
  process.env.FIREBASE_DATABASE_URL = databaseURL || 'https://techalfa-test-default-rtdb.firebaseio.com'
  delete process.env.GOOGLE_APPLICATION_CREDENTIALS
}

clearFirebaseEnvironment()

after(() => {
  for (const [name, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) delete process.env[name]
    else process.env[name] = value
  }
})

test('Firebase status lists missing variable names without exposing values', () => {
  const status = getFirebaseAdminStatus()
  assert.deepEqual(status, {
    status:'unavailable',
    database:'unavailable',
    missingVariables:variableNames,
  })
})

test('Firebase Admin rejects invalid Database URLs', () => {
  validFirebaseEnvironment({ databaseURL:'file:///private/firebase.json' })
  assert.throws(getFirebaseAdminApp, error => {
    assert.deepEqual(error.variables,['FIREBASE_DATABASE_URL'])
    assert.equal(error.statusCode,503)
    assert.equal(error.message.includes('private/firebase'),false)
    return true
  })
})

test('Firebase Admin parses escaped multiline keys and reuses its app and Realtime Database', async () => {
  validFirebaseEnvironment()

  const app = getFirebaseAdminApp()
  assert.equal(getFirebaseAdminApp(),app)
  assert.equal(getFirebaseAdminDatabase(),getFirebaseAdminDatabase())
  assert.deepEqual(getFirebaseAdminStatus(), {
    status:'configured',
    database:'configured',
    missingVariables:[],
  })

  const readiness = await checkFirebaseAdminReadiness({
    database:{
      ref:path => ({
        limitToFirst:limit => ({
          once:async event => {
            assert.equal(path,'admins')
            assert.equal(limit,1)
            assert.equal(event,'value')
          },
        }),
      }),
    },
  })
  assert.deepEqual(readiness, {
    status:'ready',
    database:'ready',
    missingVariables:[],
    unavailableServices:[],
  })
})

test('Firebase Admin accepts and validates GOOGLE_APPLICATION_CREDENTIALS', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'techalfa-firebase-admin-'))
  const credentialsPath = join(directory, 'service-account.json')
  const { privateKey } = generateKeyPairSync('rsa', {
    modulusLength:2048,
    privateKeyEncoding:{ format:'pem', type:'pkcs8' },
    publicKeyEncoding:{ format:'pem', type:'spki' },
  })
  writeFileSync(credentialsPath, JSON.stringify({
    project_id:'techalfa-test',
    client_email:'firebase-adminsdk-test@techalfa-test.iam.gserviceaccount.com',
    private_key:privateKey,
  }), { mode:0o600 })

  try {
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON = ''
    process.env.GOOGLE_APPLICATION_CREDENTIALS = join(directory, 'missing-service-account.json')
    process.env.FIREBASE_DATABASE_URL = 'https://techalfa-test-default-rtdb.firebaseio.com'
    const firebaseAdmin = await import(`../src/config/firebaseAdmin.js?adc-test=${Date.now()}`)
    assert.throws(firebaseAdmin.getFirebaseAdminApp, error => {
      assert.deepEqual(error.variables,['GOOGLE_APPLICATION_CREDENTIALS'])
      assert.doesNotMatch(error.message,/private_key|client_email/)
      return true
    })
    process.env.GOOGLE_APPLICATION_CREDENTIALS = credentialsPath
    assert.equal(firebaseAdmin.getFirebaseAdminStatus().status,'configured')
  } finally {
    rmSync(directory, { recursive:true, force:true })
  }
})
