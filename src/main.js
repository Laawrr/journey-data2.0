import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { createAppRouter } from './router'
import { isDemoBypassEnabled } from './services/demoAuth'
import { resolvePostAuthRoute } from './services/introState'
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

  await authStore.restoreSession()

  if (authStore.user && !authStore.isTeacher) {
    if (isDemoBypassEnabled()) {
      progressStore.applyDemoSession(authStore.user)
    } else if (!progressStore.hasHydratedProgressFor(authStore.user)) {
      progressStore.restoreSessionSnapshot(authStore.user, null, { persist: false })
    }
  }

  setupInstallPromptListeners(pwaStore)

  const router = createAppRouter(pinia)

  app.use(router)
  app.mount('#app')

  registerServiceWorker()

  void router.isReady().then(async () => {
    const hadAuthUser = Boolean(authStore.user)
    const hadHydratedProgress =
      authStore.user && !authStore.isTeacher
        ? progressStore.hasHydratedProgressFor(authStore.user)
        : false

    void hydrateOfflineStores(pinia, { preferExistingState: true }).then(async () => {
      const hasNewAuthUser = !hadAuthUser && authStore.isAuthenticated
      const hasNewProgressHydration =
        authStore.user &&
        !authStore.isTeacher &&
        !hadHydratedProgress &&
        progressStore.hasHydratedProgressFor(authStore.user)

      if (hasNewAuthUser && router.currentRoute.value.meta.guestOnly) {
        const redirectPath =
          typeof router.currentRoute.value.query.redirect === 'string'
            ? router.currentRoute.value.query.redirect
            : '/dashboard'
        await router.replace(
          resolvePostAuthRoute(
            authStore.user,
            progressStore.progress,
            redirectPath,
            progressStore.introCompleted
          )
        )
      } else if (hasNewProgressHydration && router.currentRoute.value.meta.studentOnly) {
        await router.replace(router.currentRoute.value.fullPath)
      }

      if (authStore.user && !authStore.isTeacher && !isDemoBypassEnabled()) {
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
    })
  })
}

bootstrap()
