<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getUserDisplayRole } from '@/services/roles'

const route = useRoute()
const authStore = useAuthStore()

const navigationItems = [
  {
    label: 'Dashboard',
    name: 'admin-dashboard',
    matches: ['admin-dashboard']
  },
  {
    label: 'Students',
    name: 'admin-students',
    matches: ['admin-students', 'admin-student-detail']
  },
  {
    label: 'Leaderboard',
    name: 'admin-leaderboard',
    matches: ['admin-leaderboard']
  },
  {
    label: 'Reports',
    name: 'admin-reports',
    matches: ['admin-reports']
  },
  {
    label: 'Quiz content',
    name: 'admin-quiz',
    matches: ['admin-quiz']
  },
  {
    label: 'Preview Module',
    name: 'dashboard',
    matches: ['dashboard', 'quest', 'quest-scene', 'end-quest']
  }
]

const adminDisplayName = computed(() => authStore.activeAdminUser?.fullName || 'Teacher')
const adminRole = computed(() => getUserDisplayRole(authStore.activeAdminUser).toUpperCase())
const showOfflineAdminBanner = computed(
  () =>
    typeof navigator !== 'undefined' &&
    (!navigator.onLine || route.query.offline === '1')
)

function isActive(item) {
  return item.matches.includes(String(route.name || ''))
}
</script>

<template>
  <section class="page-grid admin-layout">
    <p v-if="showOfflineAdminBanner" class="admin-layout__offline-banner no-print">
      You are offline. Teacher tools need an internet connection to load Google Sheets data.
    </p>

    <section class="page-card section-card admin-layout__hero no-print">
      <div class="stack-md">
        <span class="eyebrow">The Journey of the Center of Data</span>
        <div class="stack-sm">
          <h1 class="heading-lg">Teacher Dashboard</h1>
          <p class="text-soft admin-layout__copy">
            Review student progress, check scores, and export accurate classroom reports from one
            organized admin workspace.
          </p>
        </div>
      </div>

      <div class="admin-layout__teacher-card">
        <strong>{{ adminDisplayName }}</strong>
        <span>@{{ authStore.activeAdminUser?.username || 'teacher' }}</span>
        <span>{{ adminRole }}</span>
        <small>{{ authStore.activeAdminUser?.email }}</small>
      </div>
    </section>

    <section class="page-card admin-layout__nav no-print">
      <div class="admin-layout__nav-links">
        <RouterLink
          v-for="item in navigationItems"
          :key="item.name"
          class="admin-layout__link"
          :class="{ 'admin-layout__link--active': isActive(item) }"
          :to="{ name: item.name }"
        >
          {{ item.label }}
        </RouterLink>
      </div>
    </section>

    <RouterView />
  </section>
</template>

<style scoped>
.admin-layout__offline-banner {
  margin: 0 0 1rem;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  background: rgba(180, 120, 80, 0.18);
  color: var(--color-primary, #3d2a32);
  font-weight: 600;
}

.admin-layout__hero {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: minmax(0, 1.2fr) minmax(260px, 0.8fr);
  align-items: center;
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.28), transparent 26%),
    radial-gradient(circle at bottom left, rgba(167, 210, 203, 0.22), transparent 32%),
    rgba(247, 251, 250, 0.92);
}

.admin-layout__copy {
  max-width: 48rem;
}

.admin-layout__teacher-card {
  display: grid;
  gap: 0.35rem;
  padding: 1.15rem;
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(135, 76, 98, 0.08);
  box-shadow: 0 12px 24px rgba(89, 122, 116, 0.08);
  text-align: left;
}

.admin-layout__teacher-card strong {
  color: var(--color-primary);
  font-size: 1.05rem;
}

.admin-layout__teacher-card span,
.admin-layout__teacher-card small {
  color: var(--color-text-soft);
  font-weight: 700;
}

.admin-layout__nav {
  padding: 1rem 1.2rem;
}

.admin-layout__nav-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}

.admin-layout__link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0.85rem 1.15rem;
  border-radius: 999px;
  border: 1px solid rgba(135, 76, 98, 0.14);
  background: rgba(255, 255, 255, 0.7);
  color: var(--color-primary);
  font-weight: 800;
  transition:
    transform var(--transition-base),
    background var(--transition-base),
    box-shadow var(--transition-base);
}

.admin-layout__link:hover {
  transform: translateY(-1px);
}

.admin-layout__link--active {
  background: linear-gradient(180deg, var(--color-primary), #6d3850);
  color: #fff;
  box-shadow: 0 12px 24px rgba(135, 76, 98, 0.2);
}

@media (max-width: 860px) {
  .admin-layout__hero {
    grid-template-columns: 1fr;
  }
}
</style>
