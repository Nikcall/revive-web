type YmFunction = (
  counterId: number,
  method: string,
  ...args: any[]
) => void

declare global {
  interface Window {
    ym?: YmFunction & {
      a?: any[]
      l?: number
    }
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  // Preview is used for visual checks and Lighthouse. Do not load third-party
  // analytics there: it creates noisy network errors on restricted networks
  // and would distort the measurement without bringing production data value.
  if (window.location.hostname === 'preview.revive.su') return

  const config = useRuntimeConfig()

  const counterId = Number(config.public.yandexMetrikaId)

  if (!counterId) {
    return
  }

  let metrikaStarted = false
  let lastUrl = ''
  let previousUrl = document.referrer

  const hasConsent = () => document.cookie.split(';').some((part) =>
    part.trim() === 'revive_cookie_consent=accepted')

  const sendHit = () => {
    if (!metrikaStarted || !hasConsent()) return
    const currentUrl = window.location.href
    if (currentUrl === lastUrl) return

    window.ym?.(counterId, 'hit', currentUrl, {
      title: document.title,
      referer: previousUrl,
    })
    previousUrl = currentUrl
    lastUrl = currentUrl
  }

  const startMetrika = () => {
    if (metrikaStarted || !hasConsent()) return
    metrikaStarted = true

    if (!window.ym) {
      const ym = function (...args: any[]) {
        ;(ym.a ||= []).push(args)
      } as YmFunction & { a?: any[]; l?: number }
      ym.l = Date.now()
      window.ym = ym
    }

    const metrikaSrc = 'https://mc.yandex.ru/metrika/tag.js'

    if (!document.querySelector(`script[src="${metrikaSrc}"]`)) {
      const script = document.createElement('script')
      script.async = true
      script.src = metrikaSrc
      document.head.appendChild(script)
    }

    window.ym?.(counterId, 'init', {
      defer: true,
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: true,
    })
    sendHit()
  }

  const scheduleMetrika = () => {
    if (!hasConsent() || metrikaStarted) return
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(startMetrika, { timeout: 1800 })
    } else {
      globalThis.setTimeout(startMetrika, 1200)
    }
  }

  const onConsentChange = () => {
    if (hasConsent()) {
      startMetrika()
    } else if (metrikaStarted) {
      // The external Webvisor script cannot be reliably stopped in place.
      // Reload with the rejected cookie so it is never initialized again.
      window.location.reload()
    }
  }

  if (document.readyState === 'complete') scheduleMetrika()
  else window.addEventListener('load', scheduleMetrika, { once: true })
  window.addEventListener('revive:analytics-consent', onConsentChange)
  window.addEventListener('focus', onConsentChange)

  nuxtApp.hook('app:mounted', () => {
    sendHit()
  })

  nuxtApp.hook('page:finish', () => {
    sendHit()
  })
})
