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

function settleBootstrapTask(task, options = {}) {
  const timeoutMs = Math.max(0, Number(options.timeoutMs ?? 2500))
  const fallbackValue = options.fallbackValue
  const onError = typeof options.onError === 'function' ? options.onError : null

  let timeoutId = null

  const timeoutPromise = new Promise((resolve) => {
    if (!timeoutMs) {
      resolve(fallbackValue)
      return
    }

    timeoutId = window.setTimeout(() => resolve(fallbackValue), timeoutMs)
  })

  return Promise.race([
    Promise.resolve(task).catch((error) => {
      if (onError) {
        onError(error)
      }
      return fallbackValue
    }),
    timeoutPromise
  ]).finally(() => {
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId)
    }
  })
}

async function bootstrap() {
  const app = createApp(App)
  const pinia = createPinia()

  app.use(pinia)

  const authStore = useAuthStore(pinia)
  const pwaStore = usePwaStore(pinia)
  const progressStore = useProgressStore(pinia)

  await settleBootstrapTask(authStore.restoreSession(), {
    fallbackValue: null
  })

  if (authStore.user && !authStore.isTeacher) {
    if (isDemoBypassEnabled()) {
      const restored = progressStore.restoreSessionSnapshot(authStore.user, null, { persist: false })
      if (!restored) {
        progressStore.applyDemoSession(authStore.user)
      }
    } else if (!progressStore.hasHydratedProgressFor(authStore.user)) {
      progressStore.restoreSessionSnapshot(authStore.user, null, { persist: false })
    }
  }

  await settleBootstrapTask(hydrateOfflineStores(pinia, { preferExistingState: true }), {
    fallbackValue: false
  })

  if (
    authStore.user &&
    !authStore.isTeacher &&
    authStore.isOfflineLocalSession &&
    (typeof navigator === 'undefined' || navigator.onLine)
  ) {
    await settleBootstrapTask(authStore.promoteOfflineProfile(progressStore), {
      fallbackValue: null
    })
  }

  if (
    authStore.user &&
    !authStore.isTeacher &&
    !isDemoBypassEnabled() &&
    !authStore.isOfflineLocalSession &&
    !progressStore.hasHydratedProgressFor(authStore.user)
  ) {
    await settleBootstrapTask(
      progressStore.loadUserProgress(authStore.user, {
        includeFinalSummary: false
      }),
      {
        fallbackValue: null
      }
    )
  }

  setupInstallPromptListeners(pwaStore)

  const router = createAppRouter(pinia)

  app.use(router)
  app.mount('#app')

  registerServiceWorker()

  void router.isReady().then(async () => {
    if (
      authStore.user &&
      !authStore.isTeacher &&
      !isDemoBypassEnabled() &&
      progressStore.syncPending
    ) {
      void progressStore.syncProgress(authStore.user)
    }

    if (authStore.isAuthenticated && router.currentRoute.value.meta.guestOnly) {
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
    }
  })
}

bootstrap()
