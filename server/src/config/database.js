import mongoose from 'mongoose'

let connectionPromise

function contactStorageError(message, cause) {
  const error = new Error(message, cause ? { cause } : undefined)
  error.statusCode = 503
  error.code = 'CONTACT_STORAGE_UNAVAILABLE'
  error.publicMessage = 'Contact message storage is unavailable. Please try again later.'
  return error
}

export async function connectContactDatabase() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw contactStorageError('MONGODB_URI is required to store contact messages.')
  }

  if (mongoose.connection.readyState === 1) return
  if (connectionPromise) return connectionPromise

  connectionPromise = mongoose.connect(uri, { serverSelectionTimeoutMS:5_000 })
    .then(() => undefined)
    .catch(error => {
      connectionPromise = null
      console.error('Contact message database connection failed:', error.code || error.message)
      throw contactStorageError('MongoDB is unavailable for contact message storage.', error)
    })

  return connectionPromise
}

export async function disconnectDatabase() {
  connectionPromise = null
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
}
