import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { after, before, test } from 'node:test'
import handler from '../api/[...path].js'

let server
let baseUrl

before(async () => {
  server = createServer(handler)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  if (server) {
    server.close()
    await once(server, 'close')
  }
})

test('Vercel API function forwards health and POST routes to the Express app', async () => {
  const healthResponse = await fetch(`${baseUrl}/api/health`)
  assert.equal(healthResponse.status, 200)
  assert.equal((await healthResponse.json()).status, 'ok')

  const registrationResponse = await fetch(`${baseUrl}/api/registrations/hackathon`, {
    method:'POST',
    headers:{ 'Content-Type':'application/json' },
    body:'{}',
  })
  assert.equal(registrationResponse.status, 400)
  assert.equal((await registrationResponse.json()).error, 'Please correct the registration details.')

  const contactResponse = await fetch(`${baseUrl}/api/contact`, {
    method:'POST',
    headers:{ 'Content-Type':'application/json' },
    body:'{}',
  })
  assert.equal(contactResponse.status, 400)
  assert.equal((await contactResponse.json()).error, 'Please provide valid name, email, subject, and message.')
})
