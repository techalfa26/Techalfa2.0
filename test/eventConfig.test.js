import test from 'node:test'
import assert from 'node:assert/strict'
import { DOMAIN_COUNT, PRIZE_POOL, HACKATHON_DURATION_LABEL, VENUE } from '../src/config/event.js'

test('TechAlfa event identity uses confirmed values', () => {
  assert.equal(DOMAIN_COUNT, 5)
  assert.equal(PRIZE_POOL, 100000)
  assert.equal(HACKATHON_DURATION_LABEL, '24-Hour')
  assert.equal(VENUE, 'Reveal Soon')
})
