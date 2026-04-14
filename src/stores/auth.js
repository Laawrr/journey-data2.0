import { defineStore } from 'pinia'
import { loginUser, signupUser } from '@/services/api/authApi'
import { isBackendConfigured } from '@/services/api/client'
import { createDemoSessionUser, isDemoBypassEnabled, isDemoSessionUser } from '@/services/demoAuth'
import { hasAdminAccess, normalizeRole } from '@/services/roles'
import { clearSessionCache, loadSessionUser, saveSessionUser } from '@/services/sessionCache'
import { clearAllOfflineUserData, clearOfflineDataForUserId } from '@/services/offline/lifecycle'
import { hashPassword } from '@/services/security'

let restoreSessionPromise = null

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
    sessionRestored: false,
    isRestoringSession: false
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.user),
    isDemoBypassActive: () => isDemoBypassEnabled(),
    isDemoSession: (state) => state.user?.authMode === 'demo',
    isTeacher(state) {
      return hasAdminAccess(state.user)
    }
  },
  actions: {
    startDemoSession(options = {}) {
      this.error = ''
      this.isRestoringSession = false
      return this.setUser(createDemoSessionUser(), {
        ...options,
        persist: options.persist !== false
      })
    },
    setUser(user, options = {}) {
      const previousId = this.user?.userId || this.user?.id || ''
      const nextUser = user ? normalizeUser(user) : null
      const nextId = nextUser?.userId || nextUser?.id || ''

      if (previousId && nextId && previousId !== nextId) {
        void clearOfflineDataForUserId(previousId).catch(() => {})
      }

      this.user = nextUser
      this.sessionRestored = true

      if (options.persist === false) {
        return this.user
      }

      if (this.user) {
        saveSessionUser(this.user)
      } else {
        clearSessionCache()
      }

      return this.user
    },
    applyOfflineHydratedUser(user, options = {}) {
      if (!user) {
        this.markSessionRestoredEmpty()
        return null
      }

      this.user = normalizeUser(user)
      this.sessionRestored = true

      if (options.persist !== false) {
        saveSessionUser(this.user)
      }

      return this.user
    },
    markSessionRestoredEmpty() {
      this.user = null
      this.sessionRestored = true
    },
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
        this.setUser(response.user)
        return response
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
        this.setUser(response.user)
        return response
      } catch (error) {
        this.error = error.message || 'Unable to log in.'
        throw error
      } finally {
        this.isLoading = false
      }
    },
    async restoreSession() {
      if (isDemoBypassEnabled()) {
        return this.startDemoSession({ persist: false })
      }

      if (this.sessionRestored) {
        return this.user
      }

      if (restoreSessionPromise) {
        return restoreSessionPromise
      }

      this.isRestoringSession = true

      restoreSessionPromise = Promise.resolve()
        .then(() => {
          const cachedUser = loadSessionUser()
          this.user = cachedUser ? normalizeUser(cachedUser) : null
          this.sessionRestored = true
          return this.user
        })
        .finally(() => {
          this.isRestoringSession = false
          restoreSessionPromise = null
        })

      return restoreSessionPromise
    },
    async logout() {
      this.error = ''

      if (isDemoBypassEnabled()) {
        this.startDemoSession({ persist: false })
        return
      }

      await clearAllOfflineUserData()
      clearSessionCache()
      this.user = null
      this.sessionRestored = true
    },
    resetDemoSession(options = {}) {
      if (!isDemoBypassEnabled() && !isDemoSessionUser(this.user)) {
        return null
      }

      return this.startDemoSession({
        persist: options.persist !== false
      })
    }
  }
})
