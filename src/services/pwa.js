let activePwaStore = null
let installPromptListenersRegistered = false

function handleBeforeInstallPrompt(event) {
  if (!activePwaStore?.isInstalled) {
    event.preventDefault()
    activePwaStore?.setDeferredPrompt(event)
  }
}

function handleAppInstalled() {
  activePwaStore?.markInstalled()
}

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    return
  }

  const register = () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  }

  if (document.readyState === 'complete') {
    register()
    return
  }

  window.addEventListener('load', register, { once: true })
}

export function setupInstallPromptListeners(pwaStore) {
  activePwaStore = pwaStore

  if (activePwaStore.isInstalled) {
    activePwaStore.clearDeferredPrompt()
  }

  if (installPromptListenersRegistered) {
    return
  }

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  window.addEventListener('appinstalled', handleAppInstalled)
  installPromptListenersRegistered = true
}
