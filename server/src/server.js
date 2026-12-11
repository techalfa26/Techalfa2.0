import app from './app.js'
import { connectDatabase } from './config/database.js'

const port = process.env.PORT || 3001
app.listen(port, () => console.log(`TechAlfa API listening on http://localhost:${port}`))

async function initializeDatabase() {
  try {
    await connectDatabase()
    console.log('MongoDB connected.')
  } catch (error) {
    console.error('Unable to connect to MongoDB. Check MONGODB_URI and database network access.')
    console.error(error.message)
    const retryTimer = setTimeout(initializeDatabase, 5_000)
    retryTimer.unref()
  }
}

void initializeDatabase()
