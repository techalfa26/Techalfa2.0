import { Router } from 'express'
import { z } from 'zod'
import { requireAdmin } from '../middleware/requireAdmin.js'
import { listRegistrations, registrationsCsv, updatePaymentStatus } from '../services/envisionRegistrationService.js'
import WorkshopRegistration from '../models/WorkshopRegistration.js'
import EnvisionRegistration from '../models/EnvisionRegistration.js'

const router = Router()
router.use(requireAdmin)
const statusValues = ['pending','verified','rejected']
const safeSearch = value => String(value || '').trim().slice(0, 100)

async function registrationStats(Model, workshop = false) {
  const groups = await Model.aggregate([
    { $group:{
      _id:'$paymentStatus',
      count:{ $sum:1 },
      revenue:{ $sum:{ $cond:[{ $eq:['$paymentStatus','rejected'] },0,workshop ? '$fee' : 1000] } },
    } },
  ])
  const stats = { total:0, pending:0, verified:0, rejected:0, revenueEstimate:0 }
  for (const group of groups) {
    stats[group._id] = group.count
    stats.total += group.count
    stats.revenueEstimate += group.revenue
  }
  return stats
}

function csvEscape(value) {
  const text = String(value ?? '')
  const safeText = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
  return `"${safeText.replaceAll('"', '""')}"`
}

function workshopCsv(registrations) {
  const fields = ['registrationId','name','email','phone','college','branch','academicYear','workshop','fee','transactionId','paymentStatus','createdAt']
  const rows = registrations.map(item => fields.map(field => field === 'createdAt'
    ? item.createdAt.toISOString()
    : item[field]))
  return [fields, ...rows].map(row => row.map(csvEscape).join(',')).join('\r\n')
}

router.get('/stats', async (req,res,next) => {
  try {
    const [envision,workshop] = await Promise.all([
      registrationStats(EnvisionRegistration),
      registrationStats(WorkshopRegistration,true),
    ])
    res.json({ envision, workshop })
  } catch (error) {
    next(error)
  }
})

router.get('/workshops', async (req,res,next) => {
  try {
    const page=Math.max(1,Number.parseInt(req.query.page,10)||1)
    const limit=Math.min(100,Math.max(1,Number.parseInt(req.query.limit,10)||25))
    const status = statusValues.includes(req.query.status) ? req.query.status : ''
    const search = safeSearch(req.query.search)
    const filters = {}
    if (status) filters.paymentStatus = status
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const expression = new RegExp(escaped, 'i')
      filters.$or = [
        { registrationId:expression }, { name:expression }, { email:expression },
        { college:expression }, { transactionId:expression },
      ]
    }
    const [registrations,total]=await Promise.all([
      WorkshopRegistration.find(filters).select('+transactionId').sort({createdAt:-1}).skip((page-1)*limit).limit(limit).lean(),
      WorkshopRegistration.countDocuments(filters),
    ])
    res.json({registrations,total,page,limit})
  }catch(error){next(error)}
})

router.patch('/workshops/:registrationId/payment-status', async (req,res,next)=>{
  const parsed=z.object({paymentStatus:z.enum(['pending','verified','rejected'])}).safeParse(req.body)
  if(!parsed.success)return res.status(400).json({error:'Payment status must be pending, verified, or rejected.'})
  try{
    const registration=await WorkshopRegistration.findOneAndUpdate({registrationId:req.params.registrationId},{$set:{paymentStatus:parsed.data.paymentStatus}}, {new:true,runValidators:true}).lean()
    if(!registration)return res.status(404).json({error:'Registration not found.'})
    res.json({registration})
  }catch(error){next(error)}
})

router.get('/export.csv', async (req,res,next) => {
  try {
    const { total } = await listRegistrations({ page:1, limit:1 })
    const { registrations } = await listRegistrations({ page:1, limit:Math.max(total,1) })
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="envision-registrations.csv"')
    res.send(registrationsCsv(registrations))
  } catch (error) {
    next(error)
  }
})

router.get('/workshops/export.csv', async (req,res,next) => {
  try {
    const registrations = await WorkshopRegistration.find().select('+transactionId').sort({createdAt:-1}).lean()
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="workshop-registrations.csv"')
    res.send(workshopCsv(registrations))
  } catch (error) {
    next(error)
  }
})

router.get('/', async (req,res,next) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25))
  try {
    const status = statusValues.includes(req.query.status) ? req.query.status : ''
    const search = safeSearch(req.query.search)
    res.json(await listRegistrations({ page, limit, search, status }))
  } catch (error) {
    next(error)
  }
})

router.patch('/:registrationId/payment-status', async (req,res,next) => {
  const parsed = z.object({ paymentStatus:z.enum(['pending','verified','rejected']) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error:'Payment status must be pending, verified, or rejected.' })
  try {
    const registration = await updatePaymentStatus(req.params.registrationId, parsed.data.paymentStatus)
    if (!registration) return res.status(404).json({ error:'Registration not found.' })
    res.json({ registration })
  } catch (error) {
    next(error)
  }
})

export default router
