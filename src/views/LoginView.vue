<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { resolvePostAuthRoute } from '@/services/introState'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'
import { validateEmail, validatePassword } from '@/services/validators'

const authStore = useAuthStore()
const progressStore = useProgressStore()
const router = useRouter()
const route = useRoute()

const form = reactive({
  email: '',
  password: ''
})

const errors = reactive({
  email: '',
  password: '',
  form: ''
})

const helperText = ref('')

function validateForm() {
  errors.email = validateEmail(form.email)
  errors.password = validatePassword(form.password)
  errors.form = ''
  return !errors.email && !errors.password
}

async function handleSubmit() {
  helperText.value = ''

  if (!validateForm()) {
    errors.form = 'Please fix the highlighted fields before logging in.'
    return
  }

  try {
    await authStore.login(form)
    if (!authStore.isTeacher) {
      await progressStore.loadUserProgress(authStore.user)
    }
    helperText.value = authStore.isTeacher
      ? 'Signed in to the teacher admin panel.'
      : 'Signed in. Your learning dashboard is ready.'

    const redirectPath = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    await router.push(resolvePostAuthRoute(authStore.user, redirectPath))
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
            Sign in to return to The Journey of the Center of Data and continue from your latest
            quest stage.
          </p>
        </div>
        <div class="info-grid">
          <article class="stat-card">
            <strong>6 Learning Stages</strong>
            <p>Move from Quest 1 to END QUEST through one connected classroom adventure.</p>
          </article>
          <article class="stat-card">
            <strong>Story-Based Flow</strong>
            <p>Review the intro, continue your quests, and reach the final summary with ease.</p>
          </article>
        </div>
      </aside>

      <section class="page-card form-shell stack-lg">
        <div class="stack-sm">
          <span class="eyebrow">Welcome Back</span>
          <h2 class="heading-lg">Login</h2>
          <p class="text-soft">
            Use your email and password to open your dashboard and continue the lesson journey.
          </p>
        </div>

        <form class="stack-md" @submit.prevent="handleSubmit">
          <label class="field-group">
            <span class="field-label">Email</span>
            <input v-model="form.email" class="field-input" type="email" autocomplete="email" />
            <span v-if="errors.email" class="error-text">{{ errors.email }}</span>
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

        <div class="demo-note">
          <strong>Teacher demo account</strong>
          <span><code>teacher@numeria.edu</code> / <code>Teacher123!</code></span>
        </div>
      </section>
    </div>
  </section>
</template>

<style scoped>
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

.demo-note {
  display: grid;
  gap: 0.35rem;
  padding: 0.95rem 1rem;
  border-radius: var(--radius-md);
  background: rgba(167, 210, 203, 0.2);
  color: var(--color-text-soft);
  font-size: 0.92rem;
}

.demo-note strong {
  color: var(--color-primary);
}

.demo-note code {
  color: var(--color-primary);
  font-weight: 800;
}
</style>
