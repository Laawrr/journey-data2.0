import { defineStore } from 'pinia'
import { loginUser, signupUser } from '@/services/api/authApi'
import { isBackendConfigured } from '@/services/api/client'
import { hasAdminAccess, normalizeRole } from '@/services/roles'
import { hashPassword } from '@/services/security'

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

function assertGoogleSheetsReady(authActionLabel) {
  if (!isBackendConfigured()) {
    throw new Error('Google Sheets backend is not configured.')
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error(`Connection lost. Unable to ${authActionLabel} while offline.`)
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    isLoading: false,
    error: '',
    sessionRestored: false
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
        assertGoogleSheetsReady('sign up')

        const payload = {
          fullName: String(form.fullName).trim(),
          username: normalizeUsername(form.username),
          email: normalizeEmail(form.email),
          password: await hashPassword(form.password),
          birthday: String(form.birthday || '').trim(),
          section: String(form.section || '').trim(),
          role: 'student'
        }

        const response = await signupUser(payload)
        this.user = normalizeUser(response.user)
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
        assertGoogleSheetsReady('log in')

        const identifier = String(form.identifier || form.email || form.username || '').trim()
        const payload = {
          identifier,
          email: identifier.includes('@') ? normalizeEmail(identifier) : '',
          username: identifier.includes('@') ? '' : normalizeUsername(identifier),
          password: await hashPassword(form.password)
        }

        const response = await loginUser(payload)
        this.user = normalizeUser(response.user)
        return this.user
      } catch (error) {
        this.error = error.message || 'Unable to log in.'
        throw error
      } finally {
        this.isLoading = false
      }
    },
    async restoreSession() {
      this.sessionRestored = true
    },
    logout() {
      this.user = null
      this.error = ''
    }
  }
})
