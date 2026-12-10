export default defineNuxtPlugin(() => {
  if (!('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline support is optional if registration is blocked.
    })
  })
})
