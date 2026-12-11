import { Router } from 'express'
import mongoose from 'mongoose'
const router = Router()
router.get('/', (req,res) => {
  res.json({ status:'ok', time:new Date().toISOString() })
})
router.get('/db', (req,res) => {
  const connected = mongoose.connection.readyState === 1
  res.status(connected ? 200 : 503).json({
    status:connected ? 'ok' : 'unavailable',
    time:new Date().toISOString(),
    storage:connected ? 'MongoDB' : 'MongoDB unavailable',
  })
})
export default router
