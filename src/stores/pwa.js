import { defineStore } from 'pinia'

export const usePwaStore = defineStore('pwa', {
  state: () => ({
    deferredPrompt: null,
    isInstallAvailable: false,
    isInstalled:
      typeof window !== 'undefined' &&
      (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true)
  }),
  actions: {
    setDeferredPrompt(promptEvent) {
      this.deferredPrompt = promptEvent
      this.isInstallAvailable = Boolean(promptEvent)
    },
    clearDeferredPrompt() {
      this.deferredPrompt = null
      this.isInstallAvailable = false
    },
    markInstalled() {
      this.isInstalled = true
      this.clearDeferredPrompt()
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
