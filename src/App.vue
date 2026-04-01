<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from '@/components/Navbar.vue'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'

const route = useRoute()
const authStore = useAuthStore()
const progressStore = useProgressStore()
const isOnline = ref(navigator.onLine)

const shouldShowNavbar = computed(() => !route.meta.hideNavbar)
const pageShellClass = computed(() => ({
  'page-shell': true,
  'page-shell--fullscreen': Boolean(route.meta.fullscreenShell)
}))
const isStudentSession = computed(() => authStore.isAuthenticated && !authStore.isTeacher)
const showBackgroundSaveBanner = computed(() => isStudentSession.value && progressStore.isSyncing)
const showSessionRefreshBanner = computed(
  () => isStudentSession.value && progressStore.isRefreshingSession && !progressStore.syncPending
)
const offlineMessage = computed(
  () => 'Connection lost. Google Sheets data cannot be loaded or saved until you reconnect.'
)

function resolveRouteTransition(currentRoute) {
  if (currentRoute?.meta?.fullscreenShell) {
    return 'route-fade'
  }

  const sceneRoutes = ['dashboard', 'quest', 'end-quest', 'summary']
  return sceneRoutes.includes(String(currentRoute?.name || '')) ? 'route-scene' : 'route-soft'
}

const handleOnline = async () => {
  isOnline.value = true

  if (authStore.user && !authStore.isTeacher && progressStore.syncPending) {
    await progressStore.syncProgress(authStore.user)
  }
}

const handleOffline = () => {
  isOnline.value = false
}

const handlePageHide = () => {
  if (authStore.user && !authStore.isTeacher && progressStore.syncPending) {
    void progressStore.syncProgress(authStore.user, {
      requestOptions: {
        keepalive: true
      }
    })
  }
}

onMounted(() => {
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  window.addEventListener('pagehide', handlePageHide)
})

onBeforeUnmount(() => {
  window.removeEventListener('online', handleOnline)
  window.removeEventListener('offline', handleOffline)
  window.removeEventListener('pagehide', handlePageHide)
})
</script>

<template>
  <div class="app-shell">
    <div v-if="!isOnline" class="network-banner">
      {{ offlineMessage }}
    </div>

    <div v-else-if="showSessionRefreshBanner" class="network-banner network-banner--soft">
      Refreshing your Google Sheets session in the background.
    </div>

    <div v-else-if="showBackgroundSaveBanner" class="network-banner network-banner--soft">
      Saving your latest progress in the background.
    </div>

    <div v-else-if="isStudentSession && progressStore.syncPending" class="network-banner network-banner--soft">
      Current changes are waiting to save to Google Sheets.
    </div>

    <Navbar v-if="shouldShowNavbar" />

    <main :class="pageShellClass">
      <RouterView v-slot="{ Component, route: currentRoute }">
        <Transition :name="resolveRouteTransition(currentRoute)" mode="out-in">
          <component :is="Component" :key="currentRoute.fullPath" />
        </Transition>
      </RouterView>
    </main>

    <!-- Quest Read FAB + narration controls panel teleport here (sibling of main, outside route Transition). Do not use aria-hidden/pointer-events:none on this wrapper — they can block clicks. -->
    <div id="teleport-target-quest-read-root" class="teleport-read-fab-root" />
  </div>
</template>

<style scoped>
.page-shell--fullscreen {
  width: 100%;
  margin: 0;
  padding: 0;
}

:global(.route-soft-enter-active),
:global(.route-soft-leave-active) {
  transition:
    opacity 220ms ease,
    transform 220ms ease;
}

:global(.route-soft-enter-from),
:global(.route-soft-leave-to) {
  opacity: 0;
  transform: translateY(10px);
}

:global(.route-scene-enter-active),
:global(.route-scene-leave-active) {
  transition:
    opacity 280ms ease,
    transform 280ms ease;
}

:global(.route-scene-enter-from),
:global(.route-scene-leave-to) {
  opacity: 0;
  transform: translateY(16px) scale(0.99);
}

:global(.route-fade-enter-active),
:global(.route-fade-leave-active) {
  transition: opacity 240ms ease;
}

:global(.route-fade-enter-from),
:global(.route-fade-leave-to) {
  opacity: 0;
}
</style>
