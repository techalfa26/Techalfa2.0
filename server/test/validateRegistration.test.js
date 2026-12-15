import test from 'node:test'
import assert from 'node:assert/strict'
import { validateRegistration, validateRegistrationStatusLookup } from '../src/middleware/validateRegistration.js'

const validPayload = () => ({
  leader:{
    name:'  Alex Leader ',
    email:'ALEX@example.com',
    college:'Example College',
    branch:'Computer Science',
    phone:'9876543210',
    year:'2nd Year',
    address:'12 Example Road',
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
})

function invokeValidation(body) {
  const result = { statusCode:200, jsonBody:null, nextCalled:false }
  const response = {
    status(code) {
      result.statusCode = code
      return this
    },
    json(payload) {
      result.jsonBody = payload
      return this
    },
  }
  const request = { body }
  validateRegistration(request, response, () => { result.nextCalled = true })
  return { ...result, registration:request.registration }
}

test('validates, trims, and normalizes a two-person team', () => {
  const result = invokeValidation(validPayload())
  assert.equal(result.nextCalled, true)
  assert.equal(result.registration.leader.name, 'Alex Leader')
  assert.equal(result.registration.leader.email, 'alex@example.com')
  assert.equal(result.registration.members.length, 1)
})

test('rejects invalid Indian mobile numbers and UTR formats', () => {
  const payload = validPayload()
  payload.leader.phone = '+919876543210'
  payload.leader.email = 'not-an-email'
  payload.transactionId = '123-456'
  const result = invokeValidation(payload)
  assert.equal(result.statusCode, 400)
  assert.equal(result.nextCalled, false)
  assert.ok(result.jsonBody.fields.some(field => field.field === 'leader.phone'))
  assert.ok(result.jsonBody.fields.some(field => field.field === 'leader.email'))
  assert.ok(result.jsonBody.fields.some(field => field.field === 'transactionId'))
})

test('rejects duplicate email addresses or phone numbers within a team', () => {
  const payload = validPayload()
  payload.members[0].email = payload.leader.email
  payload.members[0].phone = payload.leader.phone
  const result = invokeValidation(payload)
  assert.equal(result.statusCode, 400)
  assert.ok(result.jsonBody.fields.some(field => field.field === 'members'))
})

test('requires a valid team name and a team size from two to four', () => {
  const payload = validPayload()
  payload.teamName = 'x'
  const result = invokeValidation(payload)
  assert.equal(result.statusCode, 400)
  assert.ok(result.jsonBody.fields.some(field => field.field === 'teamName'))

  payload.teamName='Valid Team'
  const validResult=invokeValidation(payload)
  assert.equal(validResult.nextCalled,true)
  payload.teamSize = 1
  assert.equal(invokeValidation(payload).statusCode,400)
})

test('accepts four total members and rejects a fifth', () => {
  const payload = validPayload()
  payload.members.push(
    { name:'Rae Teammate', email:'rae@example.com', phone:'7654321098', branch:'Design', year:'3rd Year' },
    { name:'Jo Teammate', email:'jo@example.com', phone:'6543210987', branch:'Physics', year:'4th Year' },
  )
  payload.teamSize = 4
  const fourPersonResult = invokeValidation(payload)
  assert.equal(fourPersonResult.nextCalled, true)
  assert.equal(fourPersonResult.registration.members.length, 3)

  payload.members.push({ name:'Max Teammate', email:'max@example.com', phone:'9876543211', branch:'Math', year:'Postgraduate' })
  const fivePersonResult = invokeValidation(payload)
  assert.equal(fivePersonResult.statusCode, 400)
  assert.ok(fivePersonResult.jsonBody.fields.some(field => field.field === 'members'))
})

test('accepts registration details containing team, payment and confirmation fields', () => {
  const payload = validPayload()
  payload.teamSize = 2
  const result = invokeValidation(payload)
  assert.equal(result.nextCalled, true)
  assert.equal(result.registration.leader.year, '2nd Year')
  assert.equal(result.registration.members[0].branch, 'Information Technology')
})

test('verifies status lookup inputs and normalizes email and transaction ID', () => {
  const result = { statusCode:200, jsonBody:null, nextCalled:false }
  const request = { body:{ leaderEmail:'ALEX@example.com', transactionId:'abc12345utr' } }
  const response = {
    status(code) {
      result.statusCode = code
      return this
    },
    json(payload) {
      result.jsonBody = payload
      return this
    },
  }
  validateRegistrationStatusLookup(request, response, () => { result.nextCalled = true })
  assert.equal(result.nextCalled,true)
  assert.equal(request.registrationStatusLookup.leaderEmail,'alex@example.com')
  assert.equal(request.registrationStatusLookup.transactionId,'ABC12345UTR')

  const invalidRequest = { body:{ leaderEmail:'not-an-email', transactionId:'x' } }
  validateRegistrationStatusLookup(invalidRequest, response, () => { result.nextCalled = true })
  assert.equal(result.statusCode,400)
})
