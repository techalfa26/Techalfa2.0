import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import { loadEnvironmentFile } from '../server/src/config/loadEnvironment.js'

const variableName = `TECHALFA_ENV_TEST_${randomUUID().replaceAll('-', '').toUpperCase()}`
const environmentFile = path.join(tmpdir(), `techalfa-${randomUUID()}.env`)

after(async () => {
  delete process.env[variableName]
  await rm(environmentFile, { force:true })
})

test('loads quoted multiline environment values without overriding existing environment', async () => {
  await writeFile(environmentFile, `${variableName}='first line\nsecond line'\n`, 'utf8')
  assert.equal(loadEnvironmentFile(environmentFile),true)
  assert.equal(process.env[variableName],'first line\nsecond line')
  process.env[variableName] = 'already set'
  loadEnvironmentFile(environmentFile)
  assert.equal(process.env[variableName],'already set')
})
