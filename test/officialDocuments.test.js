import test from 'node:test'
import assert from 'node:assert/strict'
import { DOMAIN_COUNT, HACKATHON_FEE, HACKATHON_TEAM_MAX, HACKATHON_TEAM_MIN, PRIZE_POOL, ROUNDS } from '../src/config/event.js'
import { rulebookDocument, termsDocument } from '../src/data/officialDocuments.js'

test('official documents include the confirmed TechAlfa event details', () => {
  assert.equal(PRIZE_POOL, 100000)
  assert.equal(HACKATHON_FEE, 1000)
  assert.equal(HACKATHON_TEAM_MIN, 2)
  assert.equal(HACKATHON_TEAM_MAX, 4)
  assert.equal(DOMAIN_COUNT, 5)
  assert.equal(ROUNDS, 2)
  assert.equal(rulebookDocument.sections.length, 22)
  assert.equal(termsDocument.sections.length, 21)
})

test('official documents cover evaluation and participation policies', () => {
  const rulebookText = rulebookDocument.sections.flatMap(section => [section.title, ...section.items]).join(' ').toLowerCase()
  const termsText = termsDocument.sections.flatMap(section => [section.title, ...section.items]).join(' ').toLowerCase()

  assert.match(rulebookText, /top 40%/)
  assert.match(rulebookText, /round one/)
  assert.match(rulebookText, /round two/)
  assert.match(rulebookText, /artificial intelligence & machine learning/)
  assert.match(termsText, /non-refundable after confirmation/)
  assert.match(termsText, /photography and media consent/)
  assert.match(termsText, /dispute resolution/)
  assert.match(termsText, /including firebase/)
})
