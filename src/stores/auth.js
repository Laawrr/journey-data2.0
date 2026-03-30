import { defineStore } from 'pinia'
import { loginUser, signupUser } from '@/services/api/authApi'
import { isBackendConfigured } from '@/services/api/client'
import { hasAdminAccess, normalizeRole } from '@/services/roles'
import { hashPassword } from '@/services/security'
import { loginLocalUser, signupLocalUser } from '@/services/localDb'
import { getJson, removeValue, setJson, storageKeys } from '@/services/storage'

function normalizeEmail(email) {
  return String(email).trim().toLowerCase()
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    isLoading: false,
    error: '',
    sessionRestored: false,
    authMode: isBackendConfigured() ? 'google-sheets' : 'local-cache'
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.user),
    isTeacher(state) {
      return hasAdminAccess(state.user)
    }
  },
  actions: {
    async signup(form) {
      this.isLoading = true
      this.error = ''

      try {
        const payload = {
          fullName: String(form.fullName).trim(),
          email: normalizeEmail(form.email),
          password: await hashPassword(form.password),
          section: String(form.section || '').trim(),
          role: 'student'
        }

        let user

        if (navigator.onLine && isBackendConfigured()) {
          const response = await signupUser(payload)
          user = response.user
          this.authMode = 'google-sheets'
        } else {
          user = signupLocalUser(payload)
          this.authMode = 'local-cache'
        }

        this.user = user
        this.user.role = normalizeRole(user.role)
        this.persistSession()
        return user
      } catch (error) {
        this.error = error.message || 'Unable to sign up.'
        throw error
      } finally {
        this.isLoading = false
      }
    },
    async login(form) {
      this.isLoading = true
      this.error = ''

      try {
        const payload = {
          email: normalizeEmail(form.email),
          password: await hashPassword(form.password)
        }

        let user

        if (navigator.onLine && isBackendConfigured()) {
          const response = await loginUser(payload)
          user = response.user
          this.authMode = 'google-sheets'
        } else {
          user = loginLocalUser(payload.email, payload.password)
          this.authMode = 'local-cache'
        }

        this.user = user
        this.user.role = normalizeRole(user.role)
        this.persistSession()
        return user
      } catch (error) {
        this.error = error.message || 'Unable to log in.'
        throw error
      } finally {
        this.isLoading = false
      }
    },
    async restoreSession() {
      const session = getJson(storageKeys.session, null)
      this.user = session?.user || null
      if (this.user) {
        this.user.role = normalizeRole(this.user.role)
      }
      this.authMode = session?.authMode || this.authMode
      this.sessionRestored = true
    },
    persistSession() {
      if (!this.user) {
        removeValue(storageKeys.session)
        return
      }

      setJson(storageKeys.session, {
        user: this.user,
        authMode: this.authMode
      })
    },
    logout() {
      this.user = null
      this.error = ''
      removeValue(storageKeys.session)
    }
  }
})
