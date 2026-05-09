<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { resolvePostAuthRoute } from '@/services/introState'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'
import { validatePassword, validateRequired, validateUsername } from '@/services/validators'

const authStore = useAuthStore()
const progressStore = useProgressStore()
const router = useRouter()
const route = useRoute()

const form = reactive({
  identifier: '',
  password: '',
  username: '',
  section: '',
  grade: ''
})

const errors = reactive({
  identifier: '',
  password: '',
  username: '',
  section: '',
  grade: '',
  form: ''
})

const helperText = ref('')
const isDemoMode = computed(() => authStore.isDemoBypassActive)
const redirectPath = computed(() => (typeof route.query.redirect === 'string' ? route.query.redirect : ''))
const isAdminLogin = computed(() => redirectPath.value.startsWith('/admin'))

function redirectAdminIfAuthenticated() {
  if (isAdminLogin.value && authStore.isAdminAuthenticated) {
    router.replace('/admin')
  }
}

function validateForm() {
  if (isDemoMode.value && !isAdminLogin.value) {
    errors.username = validateUsername(form.username)
    errors.section = validateRequired(form.section, 'Section')
    errors.grade = validateRequired(form.grade, 'Grade')
    errors.identifier = ''
    errors.password = ''
  } else {
    errors.identifier = validateRequired(form.identifier, 'Username or email')
    errors.password = validatePassword(form.password)
    errors.username = ''
    errors.section = ''
    errors.grade = ''
  }

  errors.form = ''
  return (
    !errors.identifier &&
    !errors.password &&
    !errors.username &&
    !errors.section &&
    !errors.grade
  )
}

async function handleSubmit() {
  helperText.value = ''

  if (!validateForm()) {
    errors.form = 'Please fix the highlighted fields before logging in.'
    return
  }

  try {
    if (isAdminLogin.value) {
      await authStore.loginAdmin(form)
      helperText.value = 'Signed in to the admin panel.'
      await router.push('/admin')
      return
    }

    const response = await authStore.login(form)
    if (authStore.user) {
      const restored = await progressStore.restorePersistedSnapshot(authStore.user, {
        persist: false
      })

      if (authStore.isDemoSession) {
        if (!restored) {
          progressStore.applyDemoSession(authStore.user)
        }
      } else if (response.appState || response.progress) {
        progressStore.applyBackendState(response, response.user)
      } else if (!restored) {
        progressStore.applyBackendState(response, response.user)
      }
    }
    helperText.value = response.sourceMode === 'demo'
        ? 'Demo session ready.'
      : response.sourceMode === 'offline-local'
        ? 'Signed in with your local offline learner profile.'
        : response.sourceMode === 'offline-cache'
          ? 'Signed in offline with your saved learner profile.'
          : 'Signed in. Your learning dashboard is ready.'

    const redirectPath = typeof route.query.redirect === 'string' ? route.query.redirect : '/intro'
    await router.push(
      resolvePostAuthRoute(
        authStore.user,
        progressStore.progress,
        redirectPath,
        progressStore.introCompleted
      )
    )
  } catch (error) {
    errors.form = error.message || authStore.error || 'Unable to log in.'
  }
}

onMounted(redirectAdminIfAuthenticated)

watch(
  () => route.query.redirect,
  () => {
    errors.form = ''
    helperText.value = ''
    redirectAdminIfAuthenticated()
  }
)
</script>

<template>
  <section class="auth-shell">
    <div class="split-layout">
      <aside class="page-card hero-panel stack-lg">
        <span class="eyebrow">The Journey of the Center of Data</span>
        <div class="stack-md">
          <h1 class="heading-xl">Enter the learning quest and continue your story.</h1>
          <p>
            Sign in to return to The Journey of the Center of Data and continue your classroom
            journey.
          </p>
        </div>
      </aside>

      <section class="page-card form-shell stack-lg">
        <div class="stack-sm">
          <span class="eyebrow">{{ isAdminLogin ? 'Restricted Access' : 'Welcome Back' }}</span>
          <h2 class="heading-lg">{{ isAdminLogin ? 'Admin Login' : 'Login' }}</h2>
          <p class="text-soft">
            {{
              isAdminLogin
                ? 'This area is restricted to authorized administrators only.'
                : isDemoMode
                ? 'Enter your demo learner details to open the app.'
                : 'Use your username or email and password to open your dashboard.'
            }}
          </p>
          <p v-if="!isDemoMode && !isAdminLogin" class="text-soft">
            Offline login works for learner profiles already saved on this device.
          </p>
        </div>

        <form class="stack-md" @submit.prevent="handleSubmit">
          <template v-if="isDemoMode && !isAdminLogin">
            <label class="field-group">
              <span class="field-label">Name</span>
              <input
                v-model="form.username"
                class="field-input"
                type="text"
                autocomplete="username"
              />
              <span v-if="errors.username" class="error-text">{{ errors.username }}</span>
            </label>

            <label class="field-group">
              <span class="field-label">Section</span>
              <input v-model="form.section" class="field-input" type="text" autocomplete="off" />
              <span v-if="errors.section" class="error-text">{{ errors.section }}</span>
            </label>

            <label class="field-group">
              <span class="field-label">Grade</span>
              <input v-model="form.grade" class="field-input" type="text" autocomplete="off" />
              <span v-if="errors.grade" class="error-text">{{ errors.grade }}</span>
            </label>
          </template>

          <template v-else>
            <label class="field-group">
              <span class="field-label">Username or Email</span>
              <input
                v-model="form.identifier"
                class="field-input"
                type="text"
                autocomplete="username"
              />
              <span v-if="errors.identifier" class="error-text">{{ errors.identifier }}</span>
            </label>

            <label class="field-group">
              <span class="field-label">Password</span>
              <input
                v-model="form.password"
                class="field-input"
                type="password"
                autocomplete="current-password"
              />
              <span v-if="errors.password" class="error-text">{{ errors.password }}</span>
            </label>
          </template>

          <span v-if="errors.form" class="error-text">{{ errors.form }}</span>
          <span v-else-if="helperText" class="success-text">{{ helperText }}</span>

          <button class="button button-primary" type="submit" :disabled="authStore.isLoading">
            {{ authStore.isLoading ? 'Logging In...' : isAdminLogin ? 'Admin Login' : 'Login' }}
          </button>
        </form>

        <p v-if="!isDemoMode && !isAdminLogin" class="text-soft">
          Need an account?
          <RouterLink class="link-inline" :to="{ name: 'signup' }">Create one here.</RouterLink>
        </p>
      </section>
    </div>
  </section>
</template>

<style scoped>
.auth-shell :deep(.split-layout) {
  align-items: stretch;
}

.hero-panel,
.form-shell {
  min-height: 100%;
}

.hero-panel {
  justify-content: center;
}

.form-shell {
  align-content: start;
}

.link-inline {
  color: var(--color-primary);
  font-weight: 800;
}

.hero-panel p,
.hero-panel strong {
  position: relative;
  z-index: 1;
}

.hero-panel .stat-card {
  background: rgba(255, 255, 255, 0.12);
  color: inherit;
}

</style>
