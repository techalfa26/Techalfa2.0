import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { after, before, test } from 'node:test'
import handler from '../api/index.js'

const vercelConfig = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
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

test('Vercel keeps Express API rewrites ahead of a non-API SPA fallback', () => {
  assert.deepEqual(vercelConfig.rewrites, [
    {
      source: '/api/:path((?!index(?:/|$)).*)',
      destination: '/api/index?__vercel_api_path=/api/:path',
    },
    {
      source: '/:path((?!api(?:/|$)).*)',
      destination: '/index.html',
    },
  ])
})

test('Vercel API function forwards health and POST routes to the Express app', async () => {
  const rewrittenApiUrl = path => `${baseUrl}/api/index?__vercel_api_path=${encodeURIComponent(path)}`
  const healthResponse = await fetch(rewrittenApiUrl('/api/health'))
  assert.equal(healthResponse.status, 200)
  assert.equal((await healthResponse.json()).status, 'ok')

  const registrationResponse = await fetch(rewrittenApiUrl('/api/registrations/hackathon'), {
    method:'POST',
    headers:{ 'Content-Type':'application/json' },
    body:'{}',
  })
  assert.equal(registrationResponse.status, 400)
  assert.equal((await registrationResponse.json()).error, 'Please correct the registration details.')

  const contactResponse = await fetch(rewrittenApiUrl('/api/contact'), {
    method:'POST',
    headers:{ 'Content-Type':'application/json' },
    body:'{}',
  })
  assert.equal(contactResponse.status, 400)
  assert.equal((await contactResponse.json()).error, 'Please provide valid name, email, subject, and message.')

  const invalidJsonResponse = await fetch(rewrittenApiUrl('/api/contact'), {
    method:'POST',
    headers:{ 'Content-Type':'application/json' },
    body:'{',
  })
  assert.equal(invalidJsonResponse.status, 400)
  assert.equal((await invalidJsonResponse.json()).error, 'Request body must be valid JSON.')

  const chatResponse = await fetch(rewrittenApiUrl('/api/chat'), {
    method:'POST',
    headers:{ 'Content-Type':'application/json' },
    body:JSON.stringify({ message:'registration' }),
  })
  assert.equal(chatResponse.status, 200)
  assert.equal(typeof (await chatResponse.json()).answer, 'string')

  const statusResponse = await fetch(rewrittenApiUrl('/api/registrations/hackathon/TA27-INVALID/status'), {
    method:'POST',
    headers:{ 'Content-Type':'application/json' },
    body:'{}',
  })
  assert.equal(statusResponse.status, 400)
  assert.match((await statusResponse.json()).error, /leader email and Transaction ID/)
})
