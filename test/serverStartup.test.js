import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const serverPath = fileURLToPath(new URL('../server/src/server.js', import.meta.url))

function startApi(port) {
  return spawn(process.execPath, [serverPath], {
    cwd:process.cwd(),
    env:{
      ...process.env,
      PORT:String(port),
      MONGODB_URI:'',
      FIREBASE_SERVICE_ACCOUNT_JSON:'',
      GOOGLE_APPLICATION_CREDENTIALS:'',
      FIREBASE_DATABASE_URL:'',
    },
    stdio:['ignore','pipe','pipe'],
  })
}

function waitForListening(child, getOutput) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      cleanup()
      reject(new Error(`API server did not start. Output: ${getOutput()}`))
    }, 10_000)
    const inspect = chunk => {
      const output = getOutput() + chunk.toString()
      const match = output.match(/TechAlfa API listening on http:\/\/0\.0\.0\.0:(\d+)/)
      if (!match) return
      cleanup()
      resolve(Number(match[1]))
    }
    const onExit = (code, signal) => {
      cleanup()
      reject(new Error(`API server exited before listening (${code || signal}). Output: ${getOutput()}`))
    }
    const cleanup = () => {
      clearTimeout(timeout)
      child.stdout.off('data', inspect)
      child.off('exit', onExit)
    }
    child.stdout.on('data', inspect)
    child.on('exit', onExit)
  })
}

test('API starts and serves health without MongoDB or Firebase credentials', async () => {
  const child = startApi(0)
  let output = ''
  child.stdout.on('data', chunk => { output += chunk.toString() })
  child.stderr.on('data', chunk => { output += chunk.toString() })
  try {
    const port = await waitForListening(child, () => output)
    assert.match(output,/Firebase registration database is unavailable/)
    assert.match(output,/FIREBASE_SERVICE_ACCOUNT_JSON/)
    assert.match(output,/FIREBASE_DATABASE_URL/)
    assert.doesNotMatch(output,/private_key|client_email/)
    const response = await fetch(`http://127.0.0.1:${port}/api/health`)
    assert.equal(response.status,200)
    assert.equal((await response.json()).status,'ok')
  } finally {
    if (child.exitCode === null) {
      const exited = once(child,'exit')
      child.kill('SIGTERM')
      await exited
    }
  }
})

test('API exits with a clear error when its port is already in use', async () => {
  const blocker = createServer()
  blocker.listen(0,'0.0.0.0')
  await once(blocker,'listening')
  const port = blocker.address().port
  const child = startApi(port)
  let output = ''
  child.stdout.on('data', chunk => { output += chunk.toString() })
  child.stderr.on('data', chunk => { output += chunk.toString() })
  try {
    const [code] = await once(child,'exit')
    assert.equal(code,1)
    assert.match(output,new RegExp(`port ${port} is already in use`))
  } finally {
    await new Promise(resolve => blocker.close(resolve))
  }
})
