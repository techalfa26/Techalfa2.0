import assert from 'node:assert/strict'
import { once } from 'node:events'
import { after, before, test } from 'node:test'

process.env.CLIENT_ORIGIN = 'http://localhost:5173/,https://preview.example.com/'
const { default:app } = await import('../server/src/app.js')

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

test('health endpoint returns liveness without requiring MongoDB', async () => {
  const response = await fetch(`${baseUrl}/api/health`)
  const body = await response.json()

  assert.equal(response.status, 200)
  assert.equal(body.status, 'ok')
  assert.ok(Number.isFinite(Date.parse(body.time)))
  assert.deepEqual(Object.keys(body).sort(), ['status', 'time'])
})

test('CORS normalizes and allows comma-separated client origins', async () => {
  for (const origin of ['http://localhost:5173', 'https://preview.example.com']) {
    const response = await fetch(`${baseUrl}/api/health`, { headers:{ Origin:origin } })
    assert.equal(response.headers.get('access-control-allow-origin'), new URL(origin).origin)
  }
})
