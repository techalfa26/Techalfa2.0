import { verifyFirebaseAdminAccess } from '../config/firebaseAdmin.js'

export function createRequireAdmin(verifyAdmin = verifyFirebaseAdminAccess) {
  return async function requireAdmin(req, res, next) {
    const match = /^Bearer\s+(\S+)$/i.exec(req.get('authorization') || '')
    if (!match) return res.status(401).json({ error:'Admin authentication is required.' })

    try {
      if (!(await verifyAdmin(match[1]))) {
        return res.status(403).json({ error:'Admin access is required.' })
      }
      return next()
    } catch (error) {
      return next(error)
    }
  }
}

export const requireAdmin = createRequireAdmin()
