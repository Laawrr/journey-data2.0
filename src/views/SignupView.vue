<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { resolvePostAuthRoute } from '@/services/introState'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'
import { validateEmail, validateName, validatePassword } from '@/services/validators'

const authStore = useAuthStore()
const progressStore = useProgressStore()
const router = useRouter()

const form = reactive({
  fullName: '',
  email: '',
  password: '',
  section: ''
})

const errors = reactive({
  fullName: '',
  email: '',
  password: '',
  form: ''
})

const helperText = ref('')

function validateForm() {
  errors.fullName = validateName(form.fullName)
  errors.email = validateEmail(form.email)
  errors.password = validatePassword(form.password)
  errors.form = ''
  return !errors.fullName && !errors.email && !errors.password
}

async function handleSubmit() {
  helperText.value = ''

  if (!validateForm()) {
    errors.form = 'Please fix the highlighted fields before signing up.'
    return
  }

  try {
    await authStore.signup(form)
    if (!authStore.isTeacher) {
      await progressStore.loadUserProgress(authStore.user)
    }
    helperText.value = 'Account created. Your quest journey is ready to begin.'
    await router.push(resolvePostAuthRoute(authStore.user))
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
            Set up your learner profile, enter your class section if needed, and step into the
            first stage of The Journey of the Center of Data.
          </p>
        </div>
        <div class="pill-row">
          <span class="eyebrow">Story-first</span>
          <span class="eyebrow">Quest progression</span>
          <span class="eyebrow">Classroom-ready</span>
        </div>
      </aside>

      <section class="page-card form-shell stack-lg">
        <div class="stack-sm">
          <span class="eyebrow">Get Started</span>
          <h2 class="heading-lg">Signup</h2>
          <p class="text-soft">Build your learner profile and unlock the dashboard.</p>
        </div>

        <form class="stack-md" @submit.prevent="handleSubmit">
          <label class="field-group">
            <span class="field-label">Full Name</span>
            <input v-model="form.fullName" class="field-input" type="text" autocomplete="name" />
            <span v-if="errors.fullName" class="error-text">{{ errors.fullName }}</span>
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
            <span class="field-label">Section / Class (Optional)</span>
            <input v-model="form.section" class="field-input" type="text" />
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
.link-inline {
  color: var(--color-primary);
  font-weight: 800;
}
</style>
