import test from 'node:test'
import assert from 'node:assert/strict'
import { loadConsent, saveConsent } from '../src/consentPreference.ts'

test('analytics and advertising choices are independent and persist', () => {
  const values = new Map()
  const storage = () => ({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  })
  const analytics = 'hooks.analyticsConsent'
  const advertising = 'hooks.advertisingConsent'
  assert.equal(loadConsent(advertising, storage), null)
  assert.equal(saveConsent(analytics, 'accepted', storage), true)
  assert.equal(loadConsent(advertising, storage), null)
  assert.equal(saveConsent(advertising, 'rejected', storage), true)
  assert.equal(loadConsent(analytics, storage), 'accepted')
  assert.equal(loadConsent(advertising, storage), 'rejected')
  assert.equal(saveConsent(advertising, 'accepted', storage), true)
  assert.equal(loadConsent(advertising, storage), 'accepted')
})
