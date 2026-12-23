import type { Mode } from './roundRules'
import { loadConsent, saveConsent } from './consentPreference.ts'
import type { Consent } from './consentPreference'

export type AnalyticsConsent = Consent
type AnalyticsEvent = 'mode_selected' | 'round_started' | 'round_ended'
type EventParameters = { mode: Mode; reason?: 'completed' | 'stopped' | 'timeout' }

export const analyticsConsentKey = 'hooks.analyticsConsent'

export function loadAnalyticsConsent(getStorage: () => Storage = () => window.localStorage): AnalyticsConsent | null {
  return loadConsent(analyticsConsentKey, getStorage)
}

export function saveAnalyticsConsent(consent: AnalyticsConsent, getStorage: () => Storage = () => window.localStorage): boolean {
  return saveConsent(analyticsConsentKey, consent, getStorage)
}

declare global {
  interface Window {
    dataLayer?: unknown[]
    [key: `ga-disable-${string}`]: boolean | undefined
  }
}

export function createAnalytics(measurementId: string | undefined, browser: Window, document: Document) {
  const configured = /^G-[A-Z0-9]+$/.test(measurementId ?? '')
  if (measurementId && !configured) console.error('Invalid Google Analytics measurement ID. Expected a G- identifier.')
  let enabled = false
  let initialized = false
  const id = measurementId ?? ''
  function send(..._args: unknown[]) {
    browser.dataLayer?.push(arguments)
  }

  return {
    configured,
    enable() {
      if (!configured || enabled) return
      enabled = true
      browser[`ga-disable-${id}`] = false
      if (initialized) return
      initialized = true
      browser.dataLayer = browser.dataLayer || []
      send('js', new Date())
      send('config', id, {
        page_location: `${browser.location.origin}${browser.location.pathname}`,
        page_referrer: '',
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      })
      send('event', 'page_view', {
        page_location: `${browser.location.origin}${browser.location.pathname}`,
        page_referrer: '',
        page_title: 'Hooks',
      })
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
      script.addEventListener('error', () => console.error('Failed to load Google Analytics.'), { once: true })
      document.head.appendChild(script)
    },
    disable() {
      enabled = false
      if (configured) browser[`ga-disable-${id}`] = true
    },
    event(name: AnalyticsEvent, parameters: EventParameters) {
      if (enabled) send('event', name, parameters)
    },
  }
}
