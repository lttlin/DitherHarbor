import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'
const { level } = core
test('DitherHarbor · level', () => {
  assert.equal(level(255, 15, 1.5), 3)
  assert.equal(level(0, 0, 1.5), 0)
  assert.equal(level(127, 0, 0), level(127, 15, 0))
})
