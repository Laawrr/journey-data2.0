import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { createAppRouter } from './router'
import { useAuthStore } from './stores/auth'
import { useProgressStore } from './stores/progress'
import { registerServiceWorker } from './services/pwa'
import './assets/theme.css'
import './assets/main.css'
import './assets/animations.css'

async function bootstrap() {
  const app = createApp(App)
  const pinia = createPinia()

  app.use(pinia)

  const authStore = useAuthStore(pinia)
  const progressStore = useProgressStore(pinia)

  await authStore.restoreSession()

  if (authStore.user && !authStore.isTeacher) {
    await progressStore.loadUserProgress(authStore.user)
  }

  const router = createAppRouter(pinia)

  app.use(router)
  app.mount('#app')

  registerServiceWorker()
}

bootstrap()
