import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import viteConfig from '../vite.config.js'

const originalEnvironment = {
  PORT:process.env.PORT,
  VITE_PORT:process.env.VITE_PORT,
  API_PROXY_TARGET:process.env.API_PROXY_TARGET,
}

after(() => {
  for (const [key, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
})

test('Vite keeps its frontend port separate from the backend proxy target', () => {
  process.env.PORT = '5173'
  process.env.VITE_PORT = '5173'
  delete process.env.API_PROXY_TARGET

  const config = viteConfig({ mode:'test' })
  assert.equal(config.server.port,5173)
  assert.equal(config.server.strictPort,true)
  assert.equal(config.server.proxy['/api'].target,'http://127.0.0.1:3001')
})

test('Vite accepts an explicit backend proxy target', () => {
  process.env.PORT = '5173'
  process.env.VITE_PORT = '5173'
  process.env.API_PROXY_TARGET = 'http://127.0.0.1:4321/'

  const config = viteConfig({ mode:'test' })
  assert.equal(config.server.proxy['/api'].target,'http://127.0.0.1:4321')
})
