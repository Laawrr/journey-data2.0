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
const showBackgroundSaveOverlay = computed(() => isStudentSession.value && progressStore.isSyncing)
const showSessionRefreshBanner = computed(
  () => isStudentSession.value && progressStore.isRefreshingSession && !progressStore.syncPending
)
/** Queued local writes / outbox only — no Sheets HTTP in flight (see progress store isSyncing). */
const showSavePendingStatus = computed(
  () =>
    isStudentSession.value &&
    progressStore.syncPending &&
    !progressStore.isSyncing &&
    isOnline.value
)
const offlineMessage = computed(
  () => 'Connection lost. Google Sheets data cannot be loaded or saved until you reconnect.'
)

function resolveRouteTransition(currentRoute) {
  if (currentRoute?.meta?.fullscreenShell) {
    return 'route-fade'
  }

  const sceneRoutes = ['dashboard', 'quest', 'end-quest']
  return sceneRoutes.includes(String(currentRoute?.name || '')) ? 'route-scene' : 'route-soft'
}

const handleOnline = async () => {
  isOnline.value = true

  if (authStore.user && !authStore.isTeacher && authStore.isOfflineLocalSession) {
    await authStore.promoteOfflineProfile(progressStore)
  }

  if (authStore.user && !authStore.isTeacher && progressStore.syncPending) {
    await progressStore.syncProgress(authStore.user)
  }
}

const handleOffline = () => {
  isOnline.value = false
}

onMounted(() => {
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
})

onBeforeUnmount(() => {
  window.removeEventListener('online', handleOnline)
  window.removeEventListener('offline', handleOffline)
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

    <Navbar v-if="shouldShowNavbar" />

    <main :class="pageShellClass">
      <RouterView v-slot="{ Component, route: currentRoute }">
        <Transition :name="resolveRouteTransition(currentRoute)" mode="out-in">
          <component :is="Component" :key="currentRoute.fullPath" />
        </Transition>
      </RouterView>

      <Transition name="save-overlay-fade">
        <div v-if="showBackgroundSaveOverlay" class="save-overlay" aria-live="polite" aria-busy="true">
          <div class="save-overlay__panel">
            <span class="save-overlay__spinner" aria-hidden="true"></span>
            <p class="save-overlay__text">Saving progress...</p>
          </div>
        </div>
      </Transition>

      <Transition name="save-pending-fade">
        <div
          v-if="showSavePendingStatus"
          class="save-pending-chip"
          role="status"
          aria-live="polite"
        >
          <span class="save-pending-chip__dot" aria-hidden="true"></span>
          <span class="save-pending-chip__text">Save queued — syncing shortly</span>
        </div>
      </Transition>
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

.save-overlay {
  position: fixed;
  inset: 0;
  z-index: 66;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(28, 22, 27, 0.24);
  backdrop-filter: blur(4px);
}

.save-overlay__panel {
  display: grid;
  justify-items: center;
  gap: 0.75rem;
  min-width: min(280px, calc(100vw - 2rem));
  padding: 1rem 1.25rem;
  border-radius: 20px;
  border: 1px solid rgba(135, 76, 98, 0.16);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.2), transparent 34%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(247, 251, 250, 0.92));
  box-shadow: 0 14px 30px rgba(41, 30, 36, 0.18);
}

.save-overlay__spinner {
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 999px;
  border: 3px solid rgba(135, 76, 98, 0.18);
  border-top-color: rgba(135, 76, 98, 0.78);
  animation: save-overlay-spin 820ms linear infinite;
}

.save-overlay__text {
  margin: 0;
  color: var(--color-primary);
  font-weight: 700;
}

.save-overlay-fade-enter-active,
.save-overlay-fade-leave-active {
  transition: opacity 180ms ease;
}

.save-overlay-fade-enter-from,
.save-overlay-fade-leave-to {
  opacity: 0;
}

@keyframes save-overlay-spin {
  to {
    transform: rotate(360deg);
  }
}

.save-pending-chip {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  z-index: 55;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  max-width: min(320px, calc(100vw - 2rem));
  padding: 0.45rem 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(135, 76, 98, 0.14);
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 6px 18px rgba(41, 30, 36, 0.1);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-primary);
  pointer-events: none;
}

.save-pending-chip__dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 999px;
  background: rgba(242, 211, 136, 0.95);
  box-shadow: 0 0 0 2px rgba(135, 76, 98, 0.12);
  flex-shrink: 0;
}

.save-pending-chip__text {
  line-height: 1.25;
}

.save-pending-fade-enter-active,
.save-pending-fade-leave-active {
  transition:
    opacity 200ms ease,
    transform 200ms ease;
}

.save-pending-fade-enter-from,
.save-pending-fade-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>
