import assert from 'node:assert/strict'
import { once } from 'node:events'
import { after, before, test } from 'node:test'

delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON
delete process.env.GOOGLE_APPLICATION_CREDENTIALS
delete process.env.FIREBASE_DATABASE_URL
delete process.env.MONGODB_URI
const { default:app } = await import('../src/app.js')

let server
let baseUrl

before(async () => {
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  if (server) {
    server.close()
    await once(server, 'close')
  }
})

function validPayload() {
  return {
    leader:{
      name:'Alex Leader',
      email:'alex@example.com',
      college:'Example College',
      branch:'Computer Science',
      phone:'9876543210',
      year:'2nd Year',
    },
    teamName:'Core Builders',
    teamSize:2,
    members:[{
      name:'Sam Teammate',
      email:'sam@example.com',
      phone:'8765432109',
      branch:'Information Technology',
      year:'1st Year',
    }],
    transactionId:'ABC12345UTR',
    termsAccepted:true,
    accuracyConfirmed:true,
  }
}

test('accepts JSON registration without participant authentication or screenshots', async () => {
  const invalidResponse = await fetch(`${baseUrl}/api/registrations/hackathon`, {
    method:'POST',
    headers:{ 'content-type':'application/json' },
    body:JSON.stringify({}),
  })
  assert.equal(invalidResponse.status,400)
  assert.ok((await invalidResponse.json()).fields.length > 0)

  const malformedResponse = await fetch(`${baseUrl}/api/registrations/hackathon`, {
    method:'POST',
    headers:{ 'content-type':'application/json' },
    body:'{"teamName":',
  })
  assert.equal(malformedResponse.status,400)
  assert.equal((await malformedResponse.json()).error,'Request body must be valid JSON.')

  const validResponse = await fetch(`${baseUrl}/api/registrations/hackathon`, {
    method:'POST',
    headers:{ 'content-type':'application/json' },
    body:JSON.stringify(validPayload()),
  })
  assert.equal(validResponse.status,503)
  const configError = await validResponse.json()
  assert.match(configError.error,/Registration database is not configured on the API/i)
  assert.match(configError.error,/FIREBASE_SERVICE_ACCOUNT_JSON/)
  assert.match(configError.error,/FIREBASE_DATABASE_URL/)
  assert.doesNotMatch(configError.error,/STORAGE|screenshot/i)
})

test('contact storage is optional at startup and reports unavailable storage on submission', async () => {
  const response = await fetch(`${baseUrl}/api/contact`, {
    method:'POST',
    headers:{ 'content-type':'application/json' },
    body:JSON.stringify({
      name:'Test User',
      email:'test@example.com',
      subject:'Contact storage check',
      message:'This request verifies optional contact storage handling.',
    }),
  })

  assert.equal(response.status,503)
  assert.equal((await response.json()).error,'Contact message storage is unavailable. Please try again later.')
})

test('Firebase health reports missing database credentials without exposing secrets', async () => {
  const response = await fetch(`${baseUrl}/api/health/firebase`)
  const body = await response.json()

  assert.equal(response.status,503)
  assert.equal(body.status,'unavailable')
  assert.equal(body.database,'unavailable')
  assert.deepEqual(body.missingVariables,[
    'FIREBASE_SERVICE_ACCOUNT_JSON',
    'GOOGLE_APPLICATION_CREDENTIALS',
    'FIREBASE_DATABASE_URL',
  ])
  assert.equal('storage' in body,false)
  assert.equal(JSON.stringify(body).includes('private_key'),false)
  assert.equal(JSON.stringify(body).includes('example'),false)
})
