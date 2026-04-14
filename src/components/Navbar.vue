<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { resolveDefaultRouteForUser } from '@/services/roles'
import { useAuthStore } from '@/stores/auth'
import { usePwaStore } from '@/stores/pwa'
import { useProgressStore } from '@/stores/progress'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const pwaStore = usePwaStore()
const progressStore = useProgressStore()

const homeRoute = computed(() =>
  authStore.isAuthenticated ? resolveDefaultRouteForUser(authStore.user) : '/login'
)
const roleLabel = computed(() => (authStore.isTeacher ? 'Teacher' : 'Student'))
const subtitleLabel = computed(() =>
  authStore.isTeacher ? 'Teacher Dashboard' : 'Learning Quest'
)
const isAdminRoute = computed(() => String(route.path || '').startsWith('/admin'))
const showResetProgressAction = computed(
  () => authStore.isAuthenticated && authStore.isDemoBypassActive && authStore.isDemoSession && !authStore.isTeacher
)

const showInstallAction = computed(() => pwaStore.isInstallAvailable && !pwaStore.isInstalled)

const handleLogout = async () => {
  await authStore.logout()
  progressStore.resetProgress()
  router.push(authStore.isDemoBypassActive ? { name: 'dashboard' } : { name: 'login' })
}

async function handleInstall() {
  await pwaStore.promptInstall()
}

async function handleResetProgress() {
  const demoUser = authStore.user

  if (!demoUser) {
    return
  }

  await progressStore.resetDemoProgress(demoUser)

  if (route.name !== 'dashboard') {
    await router.replace({ name: 'dashboard' })
  }
}
</script>

<template>
  <header class="navbar">
    <div class="navbar__inner">
      <RouterLink class="navbar__brand" :to="homeRoute">
        <div>
          <strong>The Journey of the Center of Data</strong>
          <small>{{ subtitleLabel }}</small>
        </div>
      </RouterLink>

      <nav class="navbar__actions">
        <button
          v-if="showInstallAction"
          class="button button-secondary"
          type="button"
          @click="handleInstall"
        >
          Install Offline App
        </button>
        <span v-else-if="pwaStore.isInstalled" class="navbar__install-state">Offline Ready</span>

        <span v-if="authStore.isAuthenticated" class="navbar__role">{{ roleLabel }}</span>

        <template v-if="authStore.isAuthenticated">
          <template v-if="authStore.isTeacher">
            <template v-if="!isAdminRoute">
              <RouterLink class="button button-ghost" :to="{ name: 'admin-dashboard' }">Dashboard</RouterLink>
              <RouterLink class="button button-ghost" :to="{ name: 'admin-students' }">Students</RouterLink>
              <RouterLink class="button button-ghost" :to="{ name: 'admin-leaderboard' }">Leaderboard</RouterLink>
              <RouterLink class="button button-secondary" :to="{ name: 'admin-reports' }">Reports</RouterLink>
            </template>
          </template>
          <template v-else>
            <RouterLink class="button button-ghost" :to="{ name: 'dashboard' }">Dashboard</RouterLink>
          </template>
          <button
            v-if="showResetProgressAction"
            class="button button-secondary"
            type="button"
            @click="handleResetProgress"
          >
            Reset Progress
          </button>
          <button class="button button-primary" type="button" @click="handleLogout">Logout</button>
        </template>

        <template v-else>
          <RouterLink class="button button-ghost" :to="{ name: 'login' }">Login</RouterLink>
          <RouterLink class="button button-primary" :to="{ name: 'signup' }">Signup</RouterLink>
        </template>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 20;
  padding: 0.85rem 0;
  background: rgba(222, 241, 238, 0.78);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(135, 76, 98, 0.1);
}

.navbar__inner {
  width: min(var(--page-max-width), calc(100% - 2rem));
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.navbar__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  min-width: 0;
  flex: 1 1 auto;
}

.navbar__brand strong,
.navbar__brand small {
  display: block;
}

.navbar__brand strong {
  color: var(--color-primary);
  line-height: 1.15;
}

.navbar__brand small {
  color: var(--color-text-soft);
  line-height: 1.35;
}

.navbar__actions {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  flex-wrap: wrap;
  justify-content: flex-end;
  min-width: 0;
}

.navbar__role {
  padding: 0.55rem 0.95rem;
  border-radius: 999px;
  background: rgba(167, 210, 203, 0.45);
  color: #2f5b53;
  font-size: 0.84rem;
  font-weight: 800;
}

.navbar__install-state {
  display: inline-flex;
  align-items: center;
  padding: 0.55rem 0.95rem;
  border-radius: 999px;
  background: rgba(242, 211, 136, 0.4);
  color: #6b4e13;
  font-size: 0.84rem;
  font-weight: 900;
}

@media (max-width: 760px) {
  .navbar__inner {
    align-items: flex-start;
    flex-direction: column;
  }

  .navbar__actions {
    width: 100%;
    justify-content: flex-start;
  }

  .navbar__actions > * {
    flex: 1 1 160px;
  }
}
</style>
