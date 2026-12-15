import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { test } from 'node:test'
import { superviseDevProcesses } from '../scripts/devLifecycle.mjs'

function createChild() {
  const child = new EventEmitter()
  child.exitCode = null
  child.signalCode = null
  child.signals = []
  child.kill = signal => {
    child.signals.push(signal)
    return true
  }
  child.close = (code = 0, signal = null) => {
    child.exitCode = signal ? null : code
    child.signalCode = signal
    child.emit('close', code, signal)
  }
  return child
}

function createSupervisor() {
  const signalSource = new EventEmitter()
  const messages = []
  const api = createChild()
  const vite = createChild()
  superviseDevProcesses(
    [{ name:'API', child:api }, { name:'Vite', child:vite }],
    {
      signalSource,
      log:message => messages.push(message),
      shutdownGraceMs:20,
      shutdownTimeoutMs:50,
    },
  )
  return { signalSource, messages, api, vite }
}

test('Vite exit reports its startup failure and leaves a healthy API running', () => {
  const { messages, api, vite, signalSource } = createSupervisor()
  vite.close(1)

  assert.equal(api.signals.length, 0)
  assert.equal(messages.length, 1)
  assert.match(messages[0], /API remains running/)
  assert.match(messages[0], /exit 1/)
  assert.equal(signalSource.exitCode, undefined)
})

test('Vite spawn failure reports the error and leaves a healthy API running', () => {
  const { messages, api, vite, signalSource } = createSupervisor()
  vite.emit('error', new Error('Vite lock is already owned'))
  vite.close(1)

  assert.equal(api.signals.length, 0)
  assert.equal(messages.length, 1)
  assert.match(messages[0], /API remains running/)
  assert.match(messages[0], /Vite lock is already owned/)
  assert.equal(signalSource.exitCode, undefined)
})

test('API failure stops Vite and sets a failing launcher exit code', () => {
  const { messages, api, vite, signalSource } = createSupervisor()
  api.close(1)

  assert.deepEqual(vite.signals, ['SIGTERM'])
  assert.equal(signalSource.exitCode, 1)
  assert.match(messages[0], /API stopped unexpectedly/)
  vite.close(null, 'SIGTERM')
})

test('intentional shutdown signals each child only once and ignores duplicate signals', () => {
  const { signalSource, api, vite } = createSupervisor()
  signalSource.emit('SIGINT')
  signalSource.emit('SIGINT')

  assert.deepEqual(api.signals, [])
  assert.deepEqual(vite.signals, [])
  assert.equal(signalSource.exitCode, 0)
  api.close(null, 'SIGINT')
  vite.close(null, 'SIGINT')
})

test('SIGINT shutdown falls back to SIGTERM if children do not exit', async () => {
  const { signalSource, api, vite } = createSupervisor()
  signalSource.emit('SIGINT')

  await new Promise(resolve => setTimeout(resolve, 30))
  assert.deepEqual(api.signals, ['SIGTERM'])
  assert.deepEqual(vite.signals, ['SIGTERM'])
  api.close(null, 'SIGTERM')
  vite.close(null, 'SIGTERM')
})
