import { createHash } from 'node:crypto'
import { getFirebaseAdminDatabase } from '../config/firebaseAdmin.js'

const staleReservationAgeMs = 60 * 60 * 1000

function createServiceError(message, statusCode, code) {
  const error = new Error(message)
  error.statusCode = statusCode
  error.code = code
  return error
}

function indexOwner(value) {
  return typeof value === 'string' ? value : value?.registrationId
}

function isStaleReservation(value, now) {
  return Number.isFinite(value?.reservedAt) && now - value.reservedAt > staleReservationAgeMs
}

function duplicateError(teamDuplicate) {
  return createServiceError(
    teamDuplicate
      ? 'A registration already exists for this team name.'
      : 'This Transaction ID / UTR has already been used.',
    409,
    teamDuplicate ? 'DUPLICATE_TEAM' : 'DUPLICATE_TRANSACTION',
  )
}

function createIndexKey(type, value) {
  const normalized = value.trim().normalize('NFKC').toLocaleLowerCase('en-IN')
  const digest = createHash('sha256').update(normalized).digest('hex')
  return `${type}:${digest}`
}

async function reserveRegistrationKeys(database, teamKey, transactionKey, registrationId) {
  const indexesRef = database.ref('registrationIndexes')

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const reservationTime = Date.now()
    const result = await indexesRef.transaction(current => {
      const indexes = current || {}
      if (indexes[teamKey] || indexes[transactionKey]) return
      return {
        ...indexes,
        [teamKey]:{ registrationId, reservedAt:reservationTime },
        [transactionKey]:{ registrationId, reservedAt:reservationTime },
      }
    }, false)

    if (result.committed) return { created:true }

    const indexes = result.snapshot.val() || {}
    const teamEntry = indexes[teamKey]
    const transactionEntry = indexes[transactionKey]
    const teamOwner = indexOwner(teamEntry)
    const transactionOwner = indexOwner(transactionEntry)
    const owners = [...new Set([teamOwner, transactionOwner].filter(Boolean))]
    const existingRecords = await Promise.all(owners.map(async owner => {
      const snapshot = await database.ref(`registrations/${owner}`).once('value')
      return snapshot.exists() ? { owner, record:snapshot.val() } : null
    }))
    const existingByOwner = new Map(existingRecords.filter(Boolean).map(entry => [entry.owner, entry.record]))

    if (teamOwner && teamOwner === transactionOwner && existingByOwner.has(teamOwner)) {
      return { created:false, registration:existingByOwner.get(teamOwner) }
    }

    if (teamOwner && existingByOwner.has(teamOwner)) throw duplicateError(true)
    if (transactionOwner && existingByOwner.has(transactionOwner)) throw duplicateError(false)

    const conflicts = [teamEntry, transactionEntry].filter(Boolean)
    const now = Date.now()
    if (conflicts.length && conflicts.every(entry => isStaleReservation(entry, now))) {
      await indexesRef.transaction(current => {
        if (!current) return current
        const next = { ...current }
        for (const key of [teamKey, transactionKey]) {
          if (indexOwner(next[key]) && isStaleReservation(next[key], now)) delete next[key]
        }
        return Object.keys(next).length ? next : null
      }, false)
      continue
    }

    throw duplicateError(Boolean(teamEntry))
  }

  throw createServiceError('The registration could not be reserved. Please try again.', 503, 'REGISTRATION_RESERVATION_FAILED')
}

async function releaseRegistrationKeys(database, teamKey, transactionKey, registrationId) {
  await database.ref('registrationIndexes').transaction(current => {
    if (!current) return current
    const next = { ...current }
    for (const key of [teamKey, transactionKey]) {
      if (indexOwner(next[key]) === registrationId) delete next[key]
    }
    return Object.keys(next).length ? next : null
  }, false)
}

export async function createFirebaseHackathonRegistration(
  data,
  database = getFirebaseAdminDatabase(),
) {
  const generatedKey = database.ref('registrations').push().key
  if (!generatedKey) {
    throw createServiceError('Could not generate a Registration ID. Please try again.', 503, 'REGISTRATION_ID_FAILED')
  }

  const registrationId = `TA27-${generatedKey.toUpperCase()}`
  const teamKey = createIndexKey('team', data.teamName)
  const transactionKey = createIndexKey('transaction', data.transactionId)
  const reservation = await reserveRegistrationKeys(database, teamKey, transactionKey, registrationId)
  if (!reservation.created) {
    return { registrationId:reservation.registration.registrationId, created:false }
  }

  try {
    const now = Date.now()
    const registration = {
      registrationId,
      teamName:data.teamName,
      teamSize:data.teamSize,
      leader:data.leader,
      members:data.members,
      transactionId:data.transactionId,
      paymentStatus:'pending',
      termsAccepted:true,
      accuracyConfirmed:true,
      createdAt:now,
      termsAcceptedAt:now,
    }

    const result = await database.ref(`registrations/${registrationId}`).transaction(
      current => current === null ? registration : undefined,
      false,
    )
    if (!result.committed) {
      throw createServiceError('Could not save this registration. Please try again.', 503, 'REGISTRATION_WRITE_FAILED')
    }
  } catch (error) {
    try {
      await releaseRegistrationKeys(database, teamKey, transactionKey, registrationId)
    } catch (cleanupError) {
      console.error('Unable to release failed registration duplicate-protection keys:', cleanupError)
    }
    if (error.statusCode) throw error
    console.error('Firebase Realtime Database registration write failed:', error.code || error.message)
    throw createServiceError(
      'Could not save your registration right now. Check Firebase Realtime Database configuration and backend service-account permissions.',
      503,
      'FIREBASE_DATABASE_ERROR',
    )
  }

  return { registrationId, created:true }
}

export async function findVerifiedRegistrationStatus(registrationId, credentials, database = getFirebaseAdminDatabase()) {
  const snapshot = await database.ref(`registrations/${registrationId}`).once('value')
  const registration = snapshot.val()
  if (!registration) return null

  const emailMatches = registration.leader?.email?.trim().toLowerCase() === credentials.leaderEmail
  const transactionMatches = registration.transactionId?.trim().toUpperCase() === credentials.transactionId
  if (!emailMatches || !transactionMatches) return null

  return {
    registrationId:registration.registrationId,
    paymentStatus:registration.paymentStatus,
    createdAt:registration.createdAt,
  }
}
