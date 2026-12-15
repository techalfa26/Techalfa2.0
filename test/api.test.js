import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { apiRequest } from '../src/utils/api.js'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

test('API errors preserve meaningful backend messages without retrying application failures', async () => {
  let requests = 0
  globalThis.fetch = async () => {
    requests += 1
    return new Response(JSON.stringify({ error:'Registration storage is not configured on the API.' }), {
      status:503,
      headers:{ 'content-type':'application/json' },
    })
  }

  await assert.rejects(
    apiRequest('/api/registrations/hackathon'),
    error => {
      assert.equal(error.status,503)
      assert.equal(error.message,'Registration storage is not configured on the API.')
      assert.equal(error.networkUnavailable,false)
      return true
    },
  )
  assert.equal(requests,1)
})

test('API reports a proxy connection failure when an upstream gateway returns non-JSON', async () => {
  globalThis.fetch = async () => new Response('<html>proxy error</html>', {
    status:502,
    headers:{ 'content-type':'text/html' },
  })

  await assert.rejects(
    apiRequest('/api/registrations/hackathon'),
    error => {
      assert.equal(error.status,502)
      assert.match(error.message,/proxy could not reach the backend/)
      assert.equal(error.networkUnavailable,true)
      return true
    },
  )
})
