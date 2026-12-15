import app from '../server/src/app.js'

const routeParameter = '__vercel_api_path'

export default function apiHandler(req, res) {
  const requestUrl = new URL(req.url || '/', 'http://vercel.local')
  const apiPath = requestUrl.searchParams.get(routeParameter)

  if (apiPath !== null) {
    if (!apiPath.startsWith('/api/') || apiPath.includes('?') || apiPath.includes('#')) {
      return res.status(400).json({ error:'Invalid API route.' })
    }

    requestUrl.searchParams.delete(routeParameter)
    req.url = `${apiPath}${requestUrl.search}`
  }

  return app(req, res)
}
