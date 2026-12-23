import test from 'node:test'
import assert from 'node:assert/strict'
import { canAccessMode, loadConsent, saveConsent } from '../src/consentPreference.ts'

test('Ninja and Battle require acceptance of each configured service while Practice is always available', () => {
  const choices = [null, 'accepted', 'rejected']
  for (const analyticsConfigured of [false, true]) {
    for (const advertisingConfigured of [false, true]) {
      for (const analytics of choices) {
        for (const advertising of choices) {
          const expected = (!analyticsConfigured || analytics === 'accepted') && (!advertisingConfigured || advertising === 'accepted')
          assert.equal(canAccessMode('practice', analyticsConfigured, analytics, advertisingConfigured, advertising), true)
          for (const mode of ['ninja', 'battle']) {
            assert.equal(canAccessMode(mode, analyticsConfigured, analytics, advertisingConfigured, advertising), expected)
          }
        }
      }
    }
  }
})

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
