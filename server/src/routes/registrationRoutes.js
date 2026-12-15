import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { validateRegistration, validateRegistrationStatusLookup } from '../middleware/validateRegistration.js'
import { createFirebaseHackathonRegistration, findVerifiedRegistrationStatus } from '../services/firebaseHackathonRegistrationService.js'

const router = Router()
const registrationLimiter = rateLimit({
  windowMs:15 * 60 * 1000,
  limit:5,
  standardHeaders:true,
  legacyHeaders:false,
  message:{ error:'Too many registration attempts. Please try again later.' },
})
const statusLookupLimiter = rateLimit({
  windowMs:15 * 60 * 1000,
  limit:10,
  standardHeaders:true,
  legacyHeaders:false,
  message:{ error:'Too many status lookup attempts. Please try again later.' },
})

router.post('/hackathon', registrationLimiter, validateRegistration, async (req,res,next) => {
  try {
    const result = await createFirebaseHackathonRegistration(req.registration)
    res.status(result.created ? 201 : 200).json({ registrationId:result.registrationId })
  } catch (error) {
    next(error)
  }
})
router.post('/hackathon/:registrationId/status', statusLookupLimiter, validateRegistrationStatusLookup, async (req,res,next) => {
  try {
    if (!/^TA27-[A-Z0-9_-]{1,64}$/.test(req.params.registrationId)) {
      return res.status(404).json({ error:'No registration matched those verification details.' })
    }
    const status = await findVerifiedRegistrationStatus(req.params.registrationId, req.registrationStatusLookup)
    if (!status) return res.status(404).json({ error:'No registration matched those verification details.' })
    res.json(status)
  } catch (error) {
    next(error)
  }
})
export default router
