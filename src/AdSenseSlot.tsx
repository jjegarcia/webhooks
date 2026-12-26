import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>
  }
}

const clientId = import.meta.env.VITE_ADSENSE_CLIENT_ID
const slotId = import.meta.env.VITE_ADSENSE_SLOT_ID
export const adsConfigured = /^ca-pub-\d+$/.test(clientId ?? '') && /^\d+$/.test(slotId ?? '')

function AdSenseSlot({ language }: { language: 'EN' | 'ES' }) {
  const initialized = useRef(false)

  useEffect(() => {
    if (!adsConfigured || initialized.current) return
    initialized.current = true

    window.adsbygoogle = window.adsbygoogle || []
    window.adsbygoogle.push({})

    if (!document.querySelector('script[src^="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) {
      const script = document.createElement('script')
      script.id = 'google-adsense-script'
      script.async = true
      script.crossOrigin = 'anonymous'
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`
      script.addEventListener('error', () => console.error('Failed to load the Google AdSense script.'), { once: true })
      document.head.appendChild(script)
    }
  }, [])

  if (!adsConfigured) return null

  return (
    <aside className="ad-slot" aria-label={language === 'EN' ? 'Advertisement' : 'Anuncio'}>
      <span className="ad-label">{language === 'EN' ? 'ADVERTISEMENT' : 'PUBLICIDAD'}</span>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  )
}

export default AdSenseSlot
