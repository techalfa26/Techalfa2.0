import { Router } from 'express'
import { z } from 'zod'
import { rateLimit } from 'express-rate-limit'
import ContactMessage from '../models/ContactMessage.js'
import { connectContactDatabase } from '../config/database.js'
import { requireAdmin } from '../middleware/requireAdmin.js'

const contactSchema = z.object({
  name:z.string().trim().min(2).max(100),
  email:z.string().trim().max(254).pipe(z.email()).transform(value => value.toLowerCase()),
  subject:z.string().trim().min(2).max(180),
  message:z.string().trim().min(10).max(5000),
})

export function createContactRouter({
  authorizeAdmin = requireAdmin,
  connectDatabase = connectContactDatabase,
  contactModel = ContactMessage,
} = {}) {
  const router = Router()
  const limiter = rateLimit({
    windowMs:15 * 60 * 1000,
    limit:5,
    standardHeaders:true,
    legacyHeaders:false,
    message:{ error:'Too many contact attempts. Please try again later.' },
  })

  router.get('/admin', authorizeAdmin, async (req, res, next) => {
    try {
      await connectDatabase()
      const records = await contactModel.find({}).sort({ createdAt:-1 }).lean()
      const messages = records.map(record => ({
        id:String(record._id),
        name:record.name,
        email:record.email,
        phone:record.phone || '',
        subject:record.subject,
        message:record.message,
        createdAt:record.createdAt || null,
      }))
      return res.json({ messages })
    } catch (error) {
      return next(error)
    }
  })

  router.post('/', limiter, async (req, res, next) => {
    const parsed = contactSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error:'Please provide valid name, email, subject, and message.' })
    }
    try {
      await connectDatabase()
      await contactModel.create(parsed.data)
      return res.status(201).json({ success:true })
    } catch (error) {
      return next(error)
    }
  })

  return router
}

export default createContactRouter()
