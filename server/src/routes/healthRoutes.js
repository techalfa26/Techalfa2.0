import { Router } from 'express'
import mongoose from 'mongoose'
import { checkFirebaseAdminReadiness } from '../config/firebaseAdmin.js'

const router = Router()

router.get('/', (req,res) => {
  res.json({ status:'ok', time:new Date().toISOString() })
})

router.get('/firebase', async (req,res,next) => {
  try {
    const firebase = await checkFirebaseAdminReadiness()
    const available = firebase.status === 'ready'
    res.status(available ? 200 : 503).json({
      status:available ? 'ok' : 'unavailable',
      time:new Date().toISOString(),
      database:firebase.database,
      missingVariables:firebase.missingVariables,
      ...(firebase.unavailableServices?.length ? { unavailableServices:firebase.unavailableServices } : {}),
    })
  } catch (error) {
    next(error)
  }
})

router.get('/db', (req,res) => {
  const connected = mongoose.connection.readyState === 1
  res.status(connected ? 200 : 503).json({
    status:connected ? 'ok' : 'unavailable',
    time:new Date().toISOString(),
    storage:connected ? 'contact-message MongoDB' : 'contact-message MongoDB unavailable',
  })
})
export default router
