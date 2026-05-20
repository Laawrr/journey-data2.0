<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getUserDisplayRole, resolveDefaultRouteForUser } from '@/services/roles'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const progressStore = useProgressStore()

const isAdminRoute = computed(() => String(route.path || '').startsWith('/admin'))
const isActiveAdminRoute = computed(() => isAdminRoute.value && authStore.isAdminAuthenticated)
const activeNavbarUser = computed(() =>
  authStore.canBypassModuleLocks
    ? authStore.modulePreviewUser
    : isActiveAdminRoute.value
      ? authStore.activeAdminUser
      : authStore.user
)
const homeRoute = computed(() =>
  isActiveAdminRoute.value
    ? resolveDefaultRouteForUser(authStore.activeAdminUser)
    : authStore.isAuthenticated
      ? resolveDefaultRouteForUser(authStore.user)
      : '/login'
)
const roleLabel = computed(() => getUserDisplayRole(activeNavbarUser.value))
const subtitleLabel = computed(() =>
  authStore.canBypassModuleLocks
    ? `${roleLabel.value} Preview`
    : isActiveAdminRoute.value
      ? `${roleLabel.value} Dashboard`
      : 'Learning Quest'
)
const showResetProgressAction = computed(
  () => authStore.isAuthenticated && authStore.isDemoBypassActive && authStore.isDemoSession
)
const showLogoutAction = computed(() => authStore.isAuthenticated || authStore.isAdminAuthenticated)

const handleLogout = async () => {
  if (isAdminRoute.value && authStore.isAdminAuthenticated) {
    authStore.logoutAdmin()
  } else {
    await authStore.logout()
    progressStore.resetProgress()
  }
  router.push({ name: 'login' })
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
        <span v-if="authStore.isAuthenticated || authStore.isAdminAuthenticated" class="navbar__role">{{ roleLabel }}</span>

        <template v-if="authStore.isAuthenticated || authStore.isAdminAuthenticated">
          <template v-if="isActiveAdminRoute">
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
          <button
            v-if="showLogoutAction"
            class="button button-primary"
            type="button"
            @click="handleLogout"
          >
            Logout
          </button>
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
