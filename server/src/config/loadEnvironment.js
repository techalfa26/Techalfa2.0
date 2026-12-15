import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export function loadEnvironmentFile(filePath) {
  if (!existsSync(filePath)) return false
  if (typeof process.loadEnvFile !== 'function') {
    throw new Error('Loading a project-root .env file requires Node.js 20.12 or newer.')
  }
  try {
    process.loadEnvFile(filePath)
  } catch {
    throw new Error('Unable to load the project-root .env file. Check its syntax and restart the API.')
  }
  return true
}

export function loadProjectRootEnvironment() {
  const projectRootEnvPath = fileURLToPath(new URL('../../../.env', import.meta.url))
  return loadEnvironmentFile(projectRootEnvPath)
}
