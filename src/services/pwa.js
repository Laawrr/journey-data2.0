export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    return
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('Service worker registration failed.', error)
    })
  })
}

export function setupInstallPromptListeners(pwaStore) {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    pwaStore.setDeferredPrompt(event)
  })

  window.addEventListener('appinstalled', () => {
    pwaStore.markInstalled()
  })
}
