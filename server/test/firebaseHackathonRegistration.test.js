import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createFirebaseHackathonRegistration,
  findVerifiedRegistrationStatus,
} from '../src/services/firebaseHackathonRegistrationService.js'

function snapshot(value) {
  return {
    val:() => value === undefined ? null : structuredClone(value),
    exists:() => value !== undefined && value !== null,
  }
}

class FakeRealtimeDatabase {
  constructor() {
    this.data = {}
    this.keySequence = 0
  }

  ref(path) {
    return {
      push:() => ({ key:`-TEST${String(++this.keySequence).padStart(6, '0')}` }),
      once:async () => snapshot(this.read(path)),
      transaction:async update => {
        const current = this.read(path)
        const next = update(current === undefined ? null : structuredClone(current))
        if (next === undefined) return { committed:false, snapshot:snapshot(current) }
        this.write(path, next)
        return { committed:true, snapshot:snapshot(next) }
      },
    }
  }

  read(path) {
    return path.split('/').filter(Boolean).reduce((value, key) => value?.[key], this.data)
  }

  write(path, value) {
    const keys = path.split('/').filter(Boolean)
    if (!keys.length) {
      this.data = value || {}
      return
    }
    let node = this.data
    for (const key of keys.slice(0, -1)) {
      node[key] ||= {}
      node = node[key]
    }
    if (value === null) delete node[keys[keys.length - 1]]
    else node[keys[keys.length - 1]] = structuredClone(value)
  }
}

function registrationData(overrides = {}) {
  return {
    leader:{
      name:'Alex Leader',
      email:'alex@example.com',
      college:'Example College',
      branch:'Computer Science',
      phone:'9876543210',
      year:'2nd Year',
      address:'',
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
    ...overrides,
  }
}

test('stores complete JSON registration records in RTDB with unique IDs and pending status', async () => {
  const database = new FakeRealtimeDatabase()
  const first = await createFirebaseHackathonRegistration(registrationData(), database)
  const second = await createFirebaseHackathonRegistration(registrationData({
    teamName:'New Builders',
    transactionId:'XYZ98765UTR',
  }), database)

  assert.equal(first.created,true)
  assert.equal(second.created,true)
  assert.notEqual(first.registrationId,second.registrationId)

  const stored = database.read(`registrations/${first.registrationId}`)
  assert.equal(stored.registrationId,first.registrationId)
  assert.equal(stored.teamName,'Core Builders')
  assert.equal(stored.teamSize,2)
  assert.equal(stored.leader.email,'alex@example.com')
  assert.equal(stored.leader.college,'Example College')
  assert.equal(stored.members[0].phone,'8765432109')
  assert.equal(stored.transactionId,'ABC12345UTR')
  assert.equal(stored.paymentStatus,'pending')
  assert.equal(stored.termsAccepted,true)
  assert.equal(stored.accuracyConfirmed,true)
  assert.equal(Number.isFinite(stored.createdAt),true)
  assert.equal(Number.isFinite(stored.termsAcceptedAt),true)
  assert.equal('paymentScreenshot' in stored,false)
  assert.equal('createdBy' in stored,false)
  assert.equal(Object.keys(database.read('registrations')).length,2)
})

test('retries of the same team and UTR return the existing Registration ID', async () => {
  const database = new FakeRealtimeDatabase()
  const first = await createFirebaseHackathonRegistration(registrationData(), database)
  const retry = await createFirebaseHackathonRegistration(registrationData(), database)

  assert.equal(retry.created,false)
  assert.equal(retry.registrationId,first.registrationId)
  assert.equal(Object.keys(database.read('registrations')).length,1)
})

test('rejects duplicate team names and UTR numbers', async () => {
  const database = new FakeRealtimeDatabase()
  await createFirebaseHackathonRegistration(registrationData(), database)

  await assert.rejects(
    createFirebaseHackathonRegistration(registrationData({ transactionId:'DIFFERENT123' }), database),
    error => error.statusCode === 409 && error.code === 'DUPLICATE_TEAM',
  )
  await assert.rejects(
    createFirebaseHackathonRegistration(registrationData({
      teamName:'Another Team',
      transactionId:'abc12345utr',
    }), database),
    error => error.statusCode === 409 && error.code === 'DUPLICATE_TRANSACTION',
  )
})

test('status lookup verifies the registration and returns no participant details', async () => {
  const database = new FakeRealtimeDatabase()
  const created = await createFirebaseHackathonRegistration(registrationData(), database)
  const result = await findVerifiedRegistrationStatus(created.registrationId, {
    leaderEmail:'alex@example.com',
    transactionId:'ABC12345UTR',
  }, database)

  assert.deepEqual(Object.keys(result).sort(), ['createdAt', 'paymentStatus', 'registrationId'])
  assert.equal(result.registrationId,created.registrationId)
  assert.equal(await findVerifiedRegistrationStatus(created.registrationId, {
    leaderEmail:'other@example.com',
    transactionId:'ABC12345UTR',
  }, database),null)
})
