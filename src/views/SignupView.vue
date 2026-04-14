<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { resolvePostAuthRoute } from '@/services/introState'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'
import {
  validateBirthday,
  validateEmail,
  validateName,
  validatePassword,
  validateRequired,
  validateUsername
} from '@/services/validators'

const authStore = useAuthStore()
const progressStore = useProgressStore()
const router = useRouter()

const form = reactive({
  fullName: '',
  username: '',
  email: '',
  password: '',
  birthday: '',
  section: ''
})

const errors = reactive({
  fullName: '',
  username: '',
  email: '',
  password: '',
  birthday: '',
  section: '',
  form: ''
})

const helperText = ref('')

function validateForm() {
  errors.fullName = validateName(form.fullName)
  errors.username = validateUsername(form.username)
  errors.email = validateEmail(form.email)
  errors.password = validatePassword(form.password)
  errors.birthday = validateBirthday(form.birthday)
  errors.section = validateRequired(form.section, 'Section / Class')
  errors.form = ''
  return (
    !errors.fullName &&
    !errors.username &&
    !errors.email &&
    !errors.password &&
    !errors.birthday &&
    !errors.section
  )
}

async function handleSubmit() {
  helperText.value = ''

  if (!validateForm()) {
    errors.form = 'Please fix the highlighted fields before signing up.'
    return
  }

  try {
    const response = await authStore.signup(form)
    if (!authStore.isTeacher) {
      progressStore.applyBackendState(response, response.user)
    }
    helperText.value =
      response.sourceMode === 'offline-local'
        ? 'Offline learner profile created on this device. It can be registered online later.'
        : 'Account created. Your quest journey is ready to begin.'
    await router.push(
      resolvePostAuthRoute(
        authStore.user,
        progressStore.progress,
        '/dashboard',
        progressStore.introCompleted
      )
    )
  } catch (error) {
    errors.form = error.message || authStore.error || 'Unable to sign up.'
  }
}
</script>

<template>
  <section class="auth-shell">
    <div class="split-layout">
      <aside class="page-card hero-panel stack-lg">
        <span class="eyebrow">The Journey of the Center of Data</span>
        <div class="stack-md">
          <h1 class="heading-xl">Create your account and begin the learning quest.</h1>
          <p>
            Set up your learner profile and step into the first stage of The Journey of the Center
            of Data.
          </p>
        </div>
      </aside>

      <section class="page-card form-shell stack-lg">
        <div class="stack-sm signup-header">
          <span class="eyebrow">New Adventure</span>
          <h2 class="heading-lg">Signup</h2>
          <p class="text-soft">
            If you are offline, this creates a local learner profile on this device first.
          </p>
        </div>

        <form class="stack-md" @submit.prevent="handleSubmit">
          <label class="field-group">
            <span class="field-label">Full Name</span>
            <input v-model="form.fullName" class="field-input" type="text" autocomplete="name" />
            <span v-if="errors.fullName" class="error-text">{{ errors.fullName }}</span>
          </label>

          <label class="field-group">
            <span class="field-label">Username</span>
            <input
              v-model="form.username"
              class="field-input"
              type="text"
              autocomplete="username"
            />
            <span v-if="errors.username" class="error-text">{{ errors.username }}</span>
          </label>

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
              autocomplete="new-password"
            />
            <span v-if="errors.password" class="error-text">{{ errors.password }}</span>
          </label>

          <label class="field-group">
            <span class="field-label">Birthday</span>
            <input v-model="form.birthday" class="field-input" type="date" autocomplete="bday" />
            <span v-if="errors.birthday" class="error-text">{{ errors.birthday }}</span>
          </label>

          <label class="field-group">
            <span class="field-label">Section / Class</span>
            <input v-model="form.section" class="field-input" type="text" />
            <span v-if="errors.section" class="error-text">{{ errors.section }}</span>
          </label>

          <span v-if="errors.form" class="error-text">{{ errors.form }}</span>
          <span v-else-if="helperText" class="success-text">{{ helperText }}</span>

          <button class="button button-primary" type="submit" :disabled="authStore.isLoading">
            {{ authStore.isLoading ? 'Creating Account...' : 'Signup' }}
          </button>
        </form>

        <p class="text-soft">
          Already have an account?
          <RouterLink class="link-inline" :to="{ name: 'login' }">Login here.</RouterLink>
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

.signup-header {
  text-align: left;
  justify-items: start;
}
</style>
