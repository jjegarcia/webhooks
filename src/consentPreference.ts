import type { Mode } from './roundRules'

export type Consent = 'accepted' | 'rejected'

export function canAccessMode(mode: Mode, analyticsConfigured: boolean, analyticsConsent: Consent | null, advertisingConfigured: boolean, advertisingConsent: Consent | null): boolean {
  return mode === 'practice' || ((!analyticsConfigured || analyticsConsent === 'accepted') && (!advertisingConfigured || advertisingConsent === 'accepted'))
}

export function loadConsent(key: string, getStorage: () => Storage = () => window.localStorage): Consent | null {
  try {
    const value = getStorage().getItem(key)
    if (value === 'accepted' || value === 'rejected') return value
    if (value !== null) console.warn(`Ignoring unsupported consent preference for ${key}:`, value)
  } catch (error) {
    console.warn(`Unable to load consent preference for ${key}`, error)
  }
  return null
}

export function saveConsent(key: string, consent: Consent, getStorage: () => Storage = () => window.localStorage): boolean {
  try {
    getStorage().setItem(key, consent)
    return true
  } catch (error) {
    console.error(`Unable to save consent preference for ${key}`, error)
    if (consent === 'rejected') {
      try {
        getStorage().removeItem(key)
      } catch (removeError) {
        console.error(`Unable to clear consent preference for ${key}`, removeError)
      }
    }
    return false
  }
}
