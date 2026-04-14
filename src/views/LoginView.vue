<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { resolvePostAuthRoute } from '@/services/introState'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'
import { validatePassword, validateRequired } from '@/services/validators'

const authStore = useAuthStore()
const progressStore = useProgressStore()
const router = useRouter()
const route = useRoute()

const form = reactive({
  identifier: '',
  password: ''
})

const errors = reactive({
  identifier: '',
  password: '',
  form: ''
})

const helperText = ref('')

function validateForm() {
  errors.identifier = validateRequired(form.identifier, 'Username or email')
  errors.password = validatePassword(form.password)
  errors.form = ''
  return !errors.identifier && !errors.password
}

async function handleSubmit() {
  helperText.value = ''

  if (!validateForm()) {
    errors.form = 'Please fix the highlighted fields before logging in.'
    return
  }

  try {
    const response = await authStore.login(form)
    if (!authStore.isTeacher) {
      const restored = progressStore.restoreSessionSnapshot(authStore.user, null, {
        persist: false
      })

      if (response.appState || response.progress) {
        progressStore.applyBackendState(response, response.user)
      } else if (!restored) {
        progressStore.applyBackendState(response, response.user)
      }
    }
    helperText.value = authStore.isTeacher
      ? 'Signed in to the teacher admin panel.'
      : response.sourceMode === 'offline-local'
        ? 'Signed in with your local offline learner profile.'
        : response.sourceMode === 'offline-cache'
          ? 'Signed in offline with your saved learner profile.'
          : 'Signed in. Your learning dashboard is ready.'

    const redirectPath = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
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
          <span class="eyebrow">Welcome Back</span>
          <h2 class="heading-lg">Login</h2>
          <p class="text-soft">
            Use your username or email and password to open your dashboard.
          </p>
          <p class="text-soft">
            Offline login works for learner profiles already saved on this device.
          </p>
        </div>

        <form class="stack-md" @submit.prevent="handleSubmit">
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

          <span v-if="errors.form" class="error-text">{{ errors.form }}</span>
          <span v-else-if="helperText" class="success-text">{{ helperText }}</span>

          <button class="button button-primary" type="submit" :disabled="authStore.isLoading">
            {{ authStore.isLoading ? 'Logging In...' : 'Login' }}
          </button>
        </form>

        <p class="text-soft">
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
