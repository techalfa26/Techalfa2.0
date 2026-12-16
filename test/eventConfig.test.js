import test from 'node:test'
import assert from 'node:assert/strict'
import { DATES, DOMAIN_COUNT, PRIZE_POOL, HACKATHON_DURATION_LABEL, VENUE } from '../src/config/event.js'

test('TechAlfa event identity uses confirmed values', () => {
  assert.equal(DOMAIN_COUNT, 5)
  assert.equal(PRIZE_POOL, 100000)
  assert.equal(HACKATHON_DURATION_LABEL, '24-Hour')
  assert.equal(DATES, '30 January 2027 – 31 January 2027')
  assert.equal(VENUE, 'S. B. Jain Institute of Technology, Management & Research, Near Jain International School, Yerla Village, Kalmeshwar Road, Nagpur-441501')
})
