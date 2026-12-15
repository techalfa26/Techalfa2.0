import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import healthRoutes from './routes/healthRoutes.js'
import contactRoutes from './routes/contactRoutes.js'
import chatRoutes from './routes/chatRoutes.js'
import registrationRoutes from './routes/registrationRoutes.js'

const app = express()
app.set('trust proxy', 1)
const allowedOrigins = new Set((process.env.CLIENT_ORIGIN || process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean)
  .map(origin => new URL(origin).origin))

app.use(helmet({
  contentSecurityPolicy:{
    directives:{
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      'img-src':["'self'", 'data:', 'https://images.unsplash.com'],
    },
  },
}))
app.use(cors({
  origin(origin, callback) {
    return callback(null, !origin || allowedOrigins.has(new URL(origin).origin))
  },
}))
app.use(express.json({ limit:'24kb', strict:true }))
app.use('/api/health', healthRoutes)
app.use('/api/registrations', registrationRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/chat', chatRoutes)
app.use((req,res) => res.status(404).json({ error:'Endpoint not found.' }))
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  if (error.type === 'entity.too.large') return res.status(413).json({ error:'Request body is too large.' })
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error:'Request body must be valid JSON.' })
  if (error.statusCode === 400) return res.status(400).json({ error:error.message })
  if (error.statusCode === 409) return res.status(409).json({ error:error.message })
  if (error.statusCode === 401 || error.statusCode === 403 || error.statusCode === 404) {
    return res.status(error.statusCode).json({ error:error.message })
  }
  if (error.statusCode === 503) return res.status(503).json({ error:error.publicMessage || error.message || 'The requested service is temporarily unavailable. Please try again later.' })
  console.error('Unhandled API error:', error.code || error.message)
  res.status(500).json({ error:'The request could not be completed. Please try again.' })
})
export default app
