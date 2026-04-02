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

  if (authStore.user && !authStore.isTeacher) {
    if (progressStore.syncPending) {
      progressStore.syncProgress(authStore.user)
    } else {
      progressStore.loadUserProgress(authStore.user, {
        force: true,
        background: true
      })
    }
  }

  registerServiceWorker()
}

bootstrap()
