import { loadProjectRootEnvironment } from './config/loadEnvironment.js'

loadProjectRootEnvironment()

const [{ default:app }, { disconnectDatabase }, { getFirebaseAdminStatus }] = await Promise.all([
  import('./app.js'),
  import('./config/database.js'),
  import('./config/firebaseAdmin.js'),
])

const firebaseStatus = getFirebaseAdminStatus()
if (firebaseStatus.status === 'configured') {
  console.info('Firebase Admin initialized for Realtime Database.')
} else {
  console.error(`Firebase registration database is unavailable. Missing or invalid backend environment variables: ${firebaseStatus.missingVariables.join(', ')}.`)
}

const port = Number(process.env.PORT || 3001)
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error('PORT must be a valid TCP port.')
}

const server = app.listen(port, '0.0.0.0', () => {
  const address = server.address()
  const listeningPort = typeof address === 'object' && address ? address.port : port
  console.info(`TechAlfa API listening on http://0.0.0.0:${listeningPort}`)
})

server.on('error', error => {
  if (error.code === 'EADDRINUSE') {
    console.error(`TechAlfa API could not start: port ${port} is already in use.`)
  } else {
    console.error('TechAlfa API failed to start:', error.code || error.message)
  }
  process.exitCode = 1
})

let shuttingDown = false
async function shutdown(signal) {
  if (shuttingDown) return
  shuttingDown = true
  console.info(`Received ${signal}; closing the API server.`)
  server.close(async error => {
    if (error) {
      console.error('Error while closing the API server:', error.message)
      process.exitCode = 1
    }
    try {
      await disconnectDatabase()
    } catch (databaseError) {
      console.error('Error while closing the contact database:', databaseError.message)
      process.exitCode = 1
    }
  })
}

process.once('SIGINT', () => { void shutdown('SIGINT') })
process.once('SIGTERM', () => { void shutdown('SIGTERM') })
