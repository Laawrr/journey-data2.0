import { defineStore } from 'pinia'
import { loginUser, signupUser } from '@/services/api/authApi'
import { isBackendConfigured } from '@/services/api/client'
import { hasAdminAccess, normalizeRole } from '@/services/roles'
import { hashPassword } from '@/services/security'
import { isUnlockedDemoIdentifier, loginLocalUser, signupLocalUser } from '@/services/localDb'
import { getJson, removeValue, setJson, storageKeys } from '@/services/storage'

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

function normalizeUsername(username) {
  return String(username || '')
    .trim()
    .toLowerCase()
}

function buildUsernameFallback(input = {}) {
  const normalizedEmail = normalizeEmail(input.email)
  const base =
    normalizedEmail.split('@')[0] ||
    String(input.fullName || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')

  return base || 'student'
}

function normalizeUser(user = {}) {
  const normalizedUserId = user.userId || user.id || ''

  return {
    ...user,
    userId: normalizedUserId,
    id: normalizedUserId,
    email: normalizeEmail(user.email),
    username: normalizeUsername(user.username) || buildUsernameFallback(user),
    birthday: String(user.birthday || '').trim(),
    section: String(user.section || '').trim(),
    role: normalizeRole(user.role)
  }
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
          username: normalizeUsername(form.username),
          email: normalizeEmail(form.email),
          password: await hashPassword(form.password),
          birthday: String(form.birthday || '').trim(),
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

        this.user = normalizeUser(user)
        this.persistSession()
        return this.user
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
        const identifier = String(form.identifier || form.email || form.username || '').trim()
        const payload = {
          identifier,
          email: identifier.includes('@') ? normalizeEmail(identifier) : '',
          username: identifier.includes('@') ? '' : normalizeUsername(identifier),
          password: await hashPassword(form.password)
        }

        let user

        if (isUnlockedDemoIdentifier(payload.identifier)) {
          user = loginLocalUser(payload.identifier, payload.password)
          this.authMode = 'local-cache'
        } else if (navigator.onLine && isBackendConfigured()) {
          const response = await loginUser(payload)
          user = response.user
          this.authMode = 'google-sheets'
        } else {
          user = loginLocalUser(payload.identifier, payload.password)
          this.authMode = 'local-cache'
        }

        this.user = normalizeUser(user)
        this.persistSession()
        return this.user
      } catch (error) {
        this.error = error.message || 'Unable to log in.'
        throw error
      } finally {
        this.isLoading = false
      }
    },
    async restoreSession() {
      const session = getJson(storageKeys.session, null)
      this.user = session?.user ? normalizeUser(session.user) : null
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
