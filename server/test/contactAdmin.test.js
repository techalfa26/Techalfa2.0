import assert from 'node:assert/strict'
import { once } from 'node:events'
import express from 'express'
import { after, before, test } from 'node:test'
import { createRequireAdmin } from '../src/middleware/requireAdmin.js'
import { createContactRouter } from '../src/routes/contactRoutes.js'

let server
let baseUrl
let contactReads

const sampleMessage = {
  _id:'isolated-test-message',
  name:'Test Visitor',
  email:'visitor@example.com',
  phone:'+918830079798',
  subject:'Event question',
  message:'Please share the event information.',
  createdAt:new Date('2026-01-02T03:04:05.000Z'),
}

before(async () => {
  const app = express()
  app.use(express.json())
  app.use('/api/contact', createContactRouter({
    authorizeAdmin:createRequireAdmin(async token => token === 'authorized-test-token'),
    connectDatabase:async () => {},
    contactModel:{
      find:() => ({
        sort:sort => {
          assert.deepEqual(sort, { createdAt:-1 })
          return {
            lean:async () => {
              contactReads += 1
              return [sampleMessage]
            },
          }
        },
      }),
      create:async () => {
        throw new Error('This test must not create contact submissions.')
      },
    },
  }))
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  baseUrl = `http://127.0.0.1:${server.address().port}`
  contactReads = 0
})

after(async () => {
  if (server) {
    server.close()
    await once(server, 'close')
  }
})

test('contact records are unavailable without an authorized Firebase bearer token', async () => {
  for (const [authorization, expectedStatus] of [
    [undefined, 401],
    ['Bearer invalid-token', 403],
  ]) {
    const response = await fetch(`${baseUrl}/api/contact/admin`, {
      headers:authorization ? { authorization } : {},
    })
    assert.equal(response.status, expectedStatus)
    assert.equal(contactReads, 0)
  }
})

test('authorized admins can read contact details without changing stored messages', async () => {
  const response = await fetch(`${baseUrl}/api/contact/admin`, {
    headers:{ authorization:'Bearer authorized-test-token' },
  })
  const body = await response.json()

  assert.equal(response.status, 200)
  assert.deepEqual(body.messages, [{
    id:'isolated-test-message',
    name:'Test Visitor',
    email:'visitor@example.com',
    phone:'+918830079798',
    subject:'Event question',
    message:'Please share the event information.',
    createdAt:'2026-01-02T03:04:05.000Z',
  }])
  assert.equal(contactReads, 1)
})

test('contact submission validation rejects malformed email and oversized values', async () => {
  for (const invalidFields of [
    { email:'not-an-email' },
    { message:'x'.repeat(5001) },
  ]) {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method:'POST',
      headers:{ 'content-type':'application/json' },
      body:JSON.stringify({
        name:'Test Visitor',
        email:'visitor@example.com',
        subject:'Event question',
        message:'Please share the event information.',
        ...invalidFields,
      }),
    })

    assert.equal(response.status, 400)
    assert.equal((await response.json()).error, 'Please provide valid name, email, subject, and message.')
  }

  assert.equal(contactReads, 1)
})
