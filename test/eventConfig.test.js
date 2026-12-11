import test from 'node:test'
import assert from 'node:assert/strict'
import { getWorkshopPrice } from '../src/config/event.js'

test('workshop early-bird price applies through 31 December 2026 IST', () => {
  assert.equal(getWorkshopPrice(new Date('2026-12-31T23:59:59.999+05:30')), 899)
  assert.equal(getWorkshopPrice(new Date('2027-01-01T00:00:00+05:30')), 1000)
})
