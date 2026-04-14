import { defineStore } from 'pinia'

const PWA_STORAGE_KEY = 'journey-data:pwa'

function readPersistedPwaState() {
  try {
    const raw = localStorage.getItem(PWA_STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function writePersistedPwaState(patch) {
  try {
    const current = readPersistedPwaState()
    localStorage.setItem(PWA_STORAGE_KEY, JSON.stringify({ ...current, ...patch }))
  } catch {
    // localStorage unavailable — fall back to in-memory only
  }
}

export const usePwaStore = defineStore('pwa', {
  state: () => {
    const persisted = readPersistedPwaState()
    const isStandalone =
      typeof window !== 'undefined' &&
      (window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true)

    return {
      deferredPrompt: null,
      isInstallAvailable: false,
      isInstalled: isStandalone || Boolean(persisted.isInstalled),
      setupCompleted: Boolean(persisted.setupCompleted)
    }
  },
  actions: {
    setDeferredPrompt(promptEvent) {
      this.deferredPrompt = promptEvent
      this.isInstallAvailable = Boolean(promptEvent)
      if (promptEvent && this.isInstalled) {
        this.isInstalled = false
        writePersistedPwaState({ isInstalled: false })
      }
    },
    clearDeferredPrompt() {
      this.deferredPrompt = null
      this.isInstallAvailable = false
    },
    markInstalled() {
      this.isInstalled = true
      this.clearDeferredPrompt()
      writePersistedPwaState({ isInstalled: true })
    },
    markSetupCompleted() {
      this.setupCompleted = true
      writePersistedPwaState({ setupCompleted: true })
    },
    async promptInstall() {
      if (!this.deferredPrompt) {
        return false
      }

      const promptEvent = this.deferredPrompt

      try {
        await promptEvent.prompt()
        const outcome = await promptEvent.userChoice
        return outcome?.outcome === 'accepted'
      } finally {
        this.clearDeferredPrompt()
      }
    }
  }
})
