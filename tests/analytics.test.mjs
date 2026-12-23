import test from 'node:test'
import assert from 'node:assert/strict'
import { analyticsConsentKey, createAnalytics, loadAnalyticsConsent, saveAnalyticsConsent } from '../src/analytics.ts'

function fakeBrowser() {
  const scripts = []
  const browser = { location: { origin: 'https://example.com', pathname: '/game/', search: '?private=1', hash: '#secret' } }
  const document = {
    createElement: () => ({ addEventListener() {} }),
    head: { appendChild: (script) => scripts.push(script) },
  }
  return { browser, document, scripts }
}

test('requires a valid ID and consent before loading or sending events', () => {
  const { browser, document, scripts } = fakeBrowser()
  const analytics = createAnalytics('G-123ABC', browser, document)
  assert.equal(analytics.configured, true)
  analytics.event('mode_selected', { mode: 'practice' })
  analytics.disable()
  assert.equal(scripts.length, 0)
  assert.equal(browser.dataLayer, undefined)

  analytics.enable()
  assert.equal(scripts.length, 1)
  assert.equal(scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=G-123ABC')
  const commands = browser.dataLayer.map((args) => Array.from(args))
  assert.equal(commands[1][0], 'config')
  assert.equal(commands[1][2].send_page_view, false)
  assert.equal(commands[2][1], 'page_view')
  assert.equal(commands[2][2].page_location, 'https://example.com/game/')
  assert.equal(commands[2][2].page_referrer, '')
  assert.doesNotMatch(JSON.stringify(commands), /private|secret/)

  analytics.event('round_started', { mode: 'ninja' })
  assert.deepEqual(Array.from(browser.dataLayer.at(-1)), ['event', 'round_started', { mode: 'ninja' }])
})

test('revocation blocks events, and enabling again does not duplicate script or page view', () => {
  const { browser, document, scripts } = fakeBrowser()
  const analytics = createAnalytics('G-123ABC', browser, document)
  analytics.enable()
  analytics.enable()
  analytics.disable()
  assert.equal(browser['ga-disable-G-123ABC'], true)
  const count = browser.dataLayer.length
  analytics.event('round_ended', { mode: 'battle', reason: 'timeout' })
  assert.equal(browser.dataLayer.length, count)
  analytics.enable()
  assert.equal(browser['ga-disable-G-123ABC'], false)
  assert.equal(scripts.length, 1)
  assert.equal(browser.dataLayer.filter((args) => args[1] === 'page_view').length, 1)
  analytics.event('round_ended', { mode: 'battle', reason: 'stopped' })
  assert.equal(browser.dataLayer.length, count + 1)
})

test('missing and malformed IDs remain inactive', () => {
  const originalError = console.error
  const errors = []
  console.error = (...args) => errors.push(args)
  try {
    for (const id of [undefined, '', 'not-a-ga-id', 'G-123&x=1']) {
      const { browser, document, scripts } = fakeBrowser()
      const analytics = createAnalytics(id, browser, document)
      assert.equal(analytics.configured, false)
      analytics.enable()
      analytics.event('mode_selected', { mode: 'practice' })
      assert.equal(scripts.length, 0)
      assert.equal(browser.dataLayer, undefined)
    }
    assert.equal(errors.length, 2)
  } finally {
    console.error = originalError
  }
})

test('persists consent and reports invalid or unavailable storage', () => {
  const values = new Map()
  const storage = () => ({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  })
  assert.equal(loadAnalyticsConsent(storage), null)
  assert.equal(saveAnalyticsConsent('accepted', storage), true)
  assert.equal(loadAnalyticsConsent(storage), 'accepted')
  assert.equal(saveAnalyticsConsent('rejected', storage), true)
  assert.equal(loadAnalyticsConsent(storage), 'rejected')

  const originalWarn = console.warn
  const originalError = console.error
  const warnings = []
  const errors = []
  console.warn = (...args) => warnings.push(args)
  console.error = (...args) => errors.push(args)
  try {
    values.set(analyticsConsentKey, 'invalid')
    assert.equal(loadAnalyticsConsent(storage), null)
    const unavailable = () => { throw new Error('Storage unavailable') }
    assert.equal(loadAnalyticsConsent(unavailable), null)
    assert.equal(saveAnalyticsConsent('accepted', unavailable), false)
    assert.equal(warnings.length, 2)
    assert.equal(errors.length, 1)

    const writeUnavailable = () => ({
      setItem: () => { throw new Error('Storage full') },
      removeItem: (key) => values.delete(key),
    })
    values.set(analyticsConsentKey, 'accepted')
    assert.equal(saveAnalyticsConsent('rejected', writeUnavailable), false)
    assert.equal(values.has(analyticsConsentKey), false)
  } finally {
    console.warn = originalWarn
    console.error = originalError
  }
})
