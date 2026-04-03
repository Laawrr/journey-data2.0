import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { createAppRouter } from './router'
import { hydrateOfflineStores } from './services/offline/bootstrap'
import { setupInstallPromptListeners, registerServiceWorker } from './services/pwa'
import { useAuthStore } from './stores/auth'
import { usePwaStore } from './stores/pwa'
import { useProgressStore } from './stores/progress'
import './assets/theme.css'
import './assets/main.css'
import './assets/animations.css'

async function bootstrap() {
  const app = createApp(App)
  const pinia = createPinia()

  app.use(pinia)

  const authStore = useAuthStore(pinia)
  const pwaStore = usePwaStore(pinia)
  const progressStore = useProgressStore(pinia)

  setupInstallPromptListeners(pwaStore)

  await hydrateOfflineStores(pinia)

  const router = createAppRouter(pinia)

  app.use(router)
  app.mount('#app')

  await router.isReady()

  // After initial navigation, ensure we never sync with a blank store before Sheets hydrate.
  // loadUserProgress first when local state is not trustworthy; then flush pending writes.
  if (authStore.user && !authStore.isTeacher) {
    if (!progressStore.hasHydratedProgressFor(authStore.user)) {
      await progressStore.loadUserProgress(authStore.user, {
        background: true,
        includeFinalSummary: false
      })
    }

    if (progressStore.syncPending) {
      void progressStore.syncProgress(authStore.user)
    }
  }

  registerServiceWorker()
}

bootstrap()
