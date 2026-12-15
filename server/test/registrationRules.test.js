import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const databaseRules = JSON.parse(readFileSync(new URL('../../database.rules.json', import.meta.url), 'utf8')).rules
const storageRules = readFileSync(new URL('../../storage.rules', import.meta.url), 'utf8')
const firebaseClient = readFileSync(new URL('../../src/firebase.js', import.meta.url), 'utf8')
const adminDashboard = readFileSync(new URL('../../src/pages/Admin.jsx', import.meta.url), 'utf8')
const registrationForm = readFileSync(new URL('../../src/components/RegistrationWizard.jsx', import.meta.url), 'utf8')
const apiClient = readFileSync(new URL('../../src/utils/api.js', import.meta.url), 'utf8')

test('Realtime Database keeps registration reads and writes restricted to authorized admins', () => {
  const adminRule = 'auth != null && root.child(\'admins\').child(auth.uid).val() === true'

  assert.equal(databaseRules['.read'],false)
  assert.equal(databaseRules['.write'],false)
  assert.deepEqual(databaseRules.registrationIndexes,{ '.read':false, '.write':false })
  assert.equal(databaseRules.registrations['.read'],adminRule)
  assert.equal(databaseRules.registrations['$registrationId']['.read'],adminRule)
  assert.equal(databaseRules.registrations['$registrationId']['.write'],adminRule)
  assert.equal(databaseRules.admins['$uid']['.write'],false)
  assert.equal(databaseRules.registrations['$registrationId']['.validate'].includes('createdBy'),false)
  assert.equal('paymentScreenshot' in databaseRules.registrations['$registrationId'],false)
  assert.equal(databaseRules.registrations['$registrationId']['.validate'].includes('paymentScreenshot'),false)
  assert.match(storageRules,/allow read, write: if false/)
})

test('admin dashboard reads the same protected registrations path written by the backend', () => {
  assert.match(firebaseClient,/ref\(database, `admins\/\$\{user\.uid\}`\)/)
  assert.match(firebaseClient,/snapshot\.val\(\) === true/)
  assert.match(adminDashboard,/onValue\(ref\(database, 'registrations'\)/)
  assert.match(adminDashboard,/isAuthorizedAdmin\(user\)/)
  assert.doesNotMatch(adminDashboard,/loadPaymentScreenshot|payment-screenshot/)
})

test('registration submits JSON and has no screenshot upload path', () => {
  assert.match(registrationForm,/api\.post\('\/api\/registrations\/hackathon', payload/)
  assert.doesNotMatch(registrationForm,/paymentScreenshot|UploadCloud|type="file"|FormData/)
  assert.doesNotMatch(apiClient,/FormData/)
})
