import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { DATES, VENUE } from '../../../src/config/event.js'

const router=Router()
const limiter=rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:true,legacyHeaders:false,message:{error:'Too many chat requests. Please try again later.'}})
const faq=[
  {keys:['fest','techalfa','festival','venue','date','when'],answer:`TechAlfa 2.0 is a 24-hour national hackathon. Event dates: ${DATES}. Venue: ${VENUE}.`},
  {keys:['register','registration','utr','payment'],answer:'Registration has five steps: leader details, team details, members, payment, and final review. The fee is ₹1,000 per team and payment verification remains pending until confirmed.'},
  {keys:['team','member','size','leader'],answer:'TechAlfa 2.0 teams have 1–5 members. The team leader counts as member one.'},
  {keys:['schedule','day','time','timeline'],answer:'Day 1 begins with registration verification and ends after DJ Night. Day 2 resumes at 02:00 AM and includes final judging, results, prize distribution, and departure.'},
  {keys:['prize','pool','money','rupee'],answer:'The TechAlfa 2.0 prize pool is ₹1,00,000.'},
  {keys:['eligibility','student','eligible','college'],answer:'TechAlfa 2.0 is open to students. Use the team leader’s valid Indian mobile number when registering.'},
  {keys:['contact','coordinator','phone','email','call'],answer:'Contact the organizing team at techalfa2026@gmail.com, +91 8830079798, or +91 8766787283.'},
]
router.post('/',limiter,(req,res)=>{
  const message=String(req.body?.message||'').toLowerCase()
  if(!message.trim())return res.status(400).json({error:'Please enter a question.'})
  const match=faq.find(item=>item.keys.some(key=>message.includes(key)))
  res.json({answer:match?.answer||'To Be Announced — contact the coordinator.'})
})
export default router
