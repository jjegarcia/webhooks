import test from 'node:test'
import assert from 'node:assert/strict'
import { areResultsHidden, getRoundRules, getSideResults } from '../src/roundRules.ts'

const root = { left: ['C', 'B'], right: ['S'] }

test('Ninja allows choosing a side before play and locks it once started', () => {
  assert.deepEqual(getRoundRules('ninja', root, 'right', false, 40, 0), {
    totalHooks: 1, roundComplete: false, canSubmit: false, canSwitchSide: true, canStart: true,
  })
  assert.equal(getRoundRules('ninja', root, 'right', true, 39, 0).canSwitchSide, false)
  assert.deepEqual(getRoundRules('ninja', root, 'right', false, 39, 1), {
    totalHooks: 1, roundComplete: true, canSubmit: false, canSwitchSide: false, canStart: true,
  })
  assert.equal(getRoundRules('ninja', root, 'right', false, 0, 0).canSwitchSide, false)
})

test('Ninja cannot start a side without hooks', () => {
  assert.deepEqual(getRoundRules('ninja', { left: [], right: ['S'] }, 'left', false, 40, 0), {
    totalHooks: 0, roundComplete: false, canSubmit: false, canSwitchSide: true, canStart: false,
  })
})

test('Practice counts both sides; Battle never allows switching', () => {
  assert.equal(getRoundRules('practice', root, 'left', true, 40, 1).totalHooks, 3)
  assert.equal(getRoundRules('practice', root, 'left', true, 40, 1).canSwitchSide, true)
  assert.equal(getRoundRules('battle', root, 'left', false, 40, 0).canSwitchSide, false)
})

test('Ninja and Battle accept guesses after finding every hook until play stops', () => {
  assert.equal(getRoundRules('battle', root, 'right', true, 20, 1).canSubmit, true)
  assert.equal(getRoundRules('battle', root, 'right', false, 0, 1).canSubmit, false)
  assert.equal(getRoundRules('practice', root, 'left', true, 40, 3).canSubmit, false)
  assert.equal(getRoundRules('ninja', root, 'right', true, 40, 1).canSubmit, true)
  assert.equal(getRoundRules('ninja', root, 'right', false, 0, 1).canSubmit, false)
})

test('Side results count unique guesses and missed hooks only on the selected side', () => {
  assert.deepEqual(getSideResults(root, 'left', ['left:C', 'left:C', 'right:S'], ['left:X', 'left:X', 'right:Z']), {
    right: 1, wrong: 1, missed: 1,
  })

  assert.deepEqual(getSideResults(root, 'right', [], []), { right: 0, wrong: 0, missed: 1 })
  assert.deepEqual(getSideResults(root, 'left', ['left:C', 'left:B'], []), { right: 2, wrong: 0, missed: 0 })
  assert.deepEqual(getSideResults({ left: [], right: [] }, 'left', [], []), { right: 0, wrong: 0, missed: 0 })
})

test('Ninja hides results before and during play and reveals them when the round ends', () => {
  assert.equal(areResultsHidden('ninja', false, 40, false), true)
  assert.equal(areResultsHidden('ninja', true, 40, false), true)
  assert.equal(areResultsHidden('ninja', true, 40, true), true)
  assert.equal(areResultsHidden('ninja', false, 40, true), false)
  assert.equal(areResultsHidden('ninja', false, 0, false), false)
  assert.equal(areResultsHidden('practice', true, 40, false), false)
  assert.equal(areResultsHidden('battle', false, 40, false), true)
  assert.equal(areResultsHidden('battle', true, 39, false), true)
  assert.equal(areResultsHidden('battle', false, 0, false), false)
})
