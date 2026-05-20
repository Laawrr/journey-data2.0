import { defineStore } from 'pinia'
import {
  loginAdminUser,
  loginUser,
  signupUser,
  ensureDemoStudentUser,
  initializeStudentProfile
} from '@/services/api/authApi'
import { isBackendConfigured } from '@/services/api/client'
import { createDemoSessionUser, isDemoBypassEnabled, isDemoSessionUser } from '@/services/demoAuth'

/**
 * Determines if a user should be persisted to database
 * Returns true if:
 * - User is not temporary/demo, OR
 * - Demo bypass is enabled and user is demo/temporary
 */
function shouldUserPersistToDatabase(user = null) {
  if (!user) return false
  const demoBypassEnabled = String(import.meta.env.VITE_DEMO_BYPASS_AUTH || '').trim().toLowerCase() === 'true'
  const isDemo = isDemoSessionUser(user)
  return !isDemo || demoBypassEnabled
}
import { canBypassModuleLocks, getUserDisplayRole, hasAdminAccess, normalizeRole } from '@/services/roles'
import {
  findOfflineProfileByIdentifier,
  findOfflineProfileByUserId,
  saveOfflineProfile
} from '@/services/offline/localProfiles'
import {
  clearAdminSessionCache,
  clearSessionCache,
  loadAdminSessionUser,
  loadSessionUser,
  saveAdminSessionUser,
  saveSessionUser
} from '@/services/sessionCache'
import {
  clearAllOfflineUserData,
  clearOfflineDataForUserId,
  mirrorSessionUserToIdb
} from '@/services/offline/lifecycle'
import { clearSessionRecord } from '@/services/offline/sessionRepository'
import { hashPassword } from '@/services/security'
import { useProgressStore } from '@/stores/progress'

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
    grade: String(user.grade || '').trim(),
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

function isOnline() {
  return typeof navigator === 'undefined' || navigator.onLine
}

function createOfflineUserId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `offline-${crypto.randomUUID()}`
  }

  return `offline-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

async function persistStudentOfflineProfile(user, passwordHash, options = {}) {
  if (!user || hasAdminAccess(user) || !passwordHash) {
    return null
  }

  const existingProfile =
    (await findOfflineProfileByUserId(user.userId || user.id)) ||
    (await findOfflineProfileByIdentifier(user.email || user.username))

  return saveOfflineProfile({
    profileKey: existingProfile?.profileKey,
    user,
    userId: user.userId || user.id || '',
    email: user.email,
    username: user.username,
    passwordHash,
    source: options.source || 'google-sheets',
    pendingRegistration: options.pendingRegistration === true,
    lastSyncError: options.lastSyncError || ''
  })
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    adminUser: null,
    isLoading: false,
    error: '',
    sessionRestored: false,
    isRestoringSession: false,
    lastOfflinePromotionError: ''
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.user),
    isAdminAuthenticated: (state) => hasAdminAccess(state.adminUser),
    activeAdminUser: (state) => (hasAdminAccess(state.adminUser) ? state.adminUser : null),
    modulePreviewUser: (state) =>
      canBypassModuleLocks(state.adminUser) ? state.adminUser : canBypassModuleLocks(state.user) ? state.user : null,
    canBypassModuleLocks: (state) =>
      canBypassModuleLocks(state.adminUser) || canBypassModuleLocks(state.user),
    activeDisplayRole: (state) =>
      getUserDisplayRole(
        canBypassModuleLocks(state.adminUser) ? state.adminUser : state.user || state.adminUser
      ),
    previewRoleLabel: (state) =>
      getUserDisplayRole(
        canBypassModuleLocks(state.adminUser) ? state.adminUser : canBypassModuleLocks(state.user) ? state.user : null
      ),
    isDemoBypassActive: () => isDemoBypassEnabled(),
    isDemoSession: (state) => state.user?.authMode === 'demo',
    isOfflineLocalSession: (state) => state.user?.authMode === 'offline-local',
    isTeacher(state) {
      return hasAdminAccess(state.adminUser)
    }
  },
  actions: {
    async startDemoSession(options = {}) {
      this.error = ''
      this.isRestoringSession = false
      const demoUser = this.setUser(createDemoSessionUser(options.user || {}), {
        ...options,
        persist: options.persist !== false
      })

      console.log('[DEMO_PERSIST_DEBUG] startDemoSession:', {
        isDemoBypassEnabled: isDemoBypassEnabled(),
        shouldUserPersistToDatabase: shouldUserPersistToDatabase(demoUser),
        demoUserId: demoUser?.userId,
        demoAuthMode: demoUser?.authMode,
        env_VITE_DEMO_BYPASS_AUTH: import.meta.env.VITE_DEMO_BYPASS_AUTH
      })

      // When demo bypass is enabled, initialize the demo user in Google Sheets
      if (isDemoBypassEnabled() && demoUser && shouldUserPersistToDatabase(demoUser)) {
        try {
          const demoUserId = demoUser.userId
          const demoEmail =
            normalizeEmail(demoUser.email) ||
            `${demoUserId}@demo.local`

          console.log('[DEMO_PERSIST_DEBUG] Ensuring demo user row in Users sheet:', demoUserId)
          try {
            await ensureDemoStudentUser({
              userId: demoUserId,
              fullName: String(demoUser.fullName || 'Demo User').trim() || 'Demo User',
              username: normalizeUsername(demoUser.username) || 'demo',
              email: demoEmail,
              birthday: String(demoUser.birthday || '').trim(),
              password: '',
              section: String(demoUser.section || 'demo').trim() || 'demo',
              role: 'student',
              accountStatus: 'ACTIVE'
            })
          } catch (ensureErr) {
            const ensureMessage = ensureErr?.message || ''
            if (!/already exists/i.test(ensureMessage)) {
              throw ensureErr
            }
            console.log('[DEMO_PERSIST_DEBUG] Demo user row already exists:', ensureMessage)
          }

          console.log('[DEMO_PERSIST_DEBUG] Initializing student progress record for demo user:', demoUserId)
          await initializeStudentProfile(demoUserId)
          console.log('[DEMO_PERSIST_DEBUG] Demo student profile initialized successfully')
          // Load existing progress if available
          try {
            const progressStore = useProgressStore()
            if (demoUser.userId) {
              console.log('[DEMO_PERSIST_DEBUG] Loading user progress for demo user:', demoUser.userId)
              await progressStore.loadUserProgress(demoUser, { includeFinalSummary: false })
              console.log('[DEMO_PERSIST_DEBUG] Demo user progress loaded successfully')
            }
          } catch (err) {
            console.log('[DEMO_PERSIST_DEBUG] Demo progress load note:', err.message)
          }
        } catch (err) {
          console.log('[DEMO_PERSIST_DEBUG] Demo student profile init note:', err.message)
        }
      }

      return demoUser
    },
    setUser(user, options = {}) {
      const previousId = this.user?.userId || this.user?.id || ''
      const nextUser = user ? normalizeUser(user) : null
      const nextId = nextUser?.userId || nextUser?.id || ''

      if (options.clearPreviousOfflineData !== false && previousId && nextId && previousId !== nextId) {
        void clearOfflineDataForUserId(previousId).catch(() => {})
      }

      this.user = nextUser
      this.sessionRestored = true
      this.lastOfflinePromotionError = ''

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
      this.adminUser = null
      this.sessionRestored = true
    },
    setAdminUser(user, options = {}) {
      const nextUser = user ? normalizeUser(user) : null

      if (nextUser && !hasAdminAccess(nextUser)) {
        throw new Error('Admin access is required.')
      }

      this.adminUser = nextUser
      this.sessionRestored = true

      if (options.persist === false) {
        return this.adminUser
      }

      if (this.adminUser) {
        saveAdminSessionUser(this.adminUser)
      } else {
        clearAdminSessionCache()
      }

      return this.adminUser
    },
    async signup(form) {
      this.isLoading = true
      this.error = ''

      try {
        const passwordHash = await hashPassword(form.password)
        const payload = {
          fullName: String(form.fullName).trim(),
          username: normalizeUsername(form.username),
          email: normalizeEmail(form.email),
          password: passwordHash,
          birthday: String(form.birthday || '').trim(),
          section: String(form.section || '').trim(),
          role: 'student'
        }

        if (!isBackendConfigured() || !isOnline()) {
          const existingEmailProfile = await findOfflineProfileByIdentifier(payload.email)
          const existingUsernameProfile = await findOfflineProfileByIdentifier(payload.username)
          if (existingEmailProfile || existingUsernameProfile) {
            throw new Error('This username or email is already saved on this device.')
          }

          const offlineUser = {
            ...payload,
            userId: createOfflineUserId(),
            id: '',
            authMode: 'offline-local',
            pendingRegistration: true
          }

          const savedProfile = await persistStudentOfflineProfile(offlineUser, passwordHash, {
            source: 'offline-local',
            pendingRegistration: true
          })

          if (!savedProfile) {
            throw new Error('This device could not save an offline learner profile.')
          }

          this.setUser(offlineUser)
          return {
            user: this.user,
            sourceMode: 'offline-local'
          }
        }

        assertGoogleSheetsReady('sign up')
        const response = await signupUser(payload)
        this.setUser({
          ...response.user,
          authMode: 'google-sheets',
          pendingRegistration: false
        })
        await persistStudentOfflineProfile(this.user, passwordHash, {
          source: 'google-sheets',
          pendingRegistration: false
        })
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
        if (isDemoBypassEnabled()) {
          this.startDemoSession({
            user: {
              username: form.username,
              section: form.section,
              grade: form.grade
            }
          })
          await mirrorSessionUserToIdb(this.user)

          return {
            user: this.user,
            sourceMode: 'demo'
          }
        }

        const identifier = String(form.identifier || form.email || form.username || '').trim()
        const passwordHash = await hashPassword(form.password)

        if (!isBackendConfigured() || !isOnline()) {
          const offlineProfile = await findOfflineProfileByIdentifier(identifier)

          if (!offlineProfile || offlineProfile.passwordHash !== passwordHash) {
            throw new Error(
              'Offline login is only available for learner profiles saved on this device.'
            )
          }

          this.setUser({
            ...offlineProfile.user,
            authMode: offlineProfile.pendingRegistration ? 'offline-local' : 'offline-cached',
            pendingRegistration: offlineProfile.pendingRegistration,
            profileSource: offlineProfile.source
          })

          return {
            user: this.user,
            sourceMode: offlineProfile.pendingRegistration ? 'offline-local' : 'offline-cache'
          }
        }

        assertGoogleSheetsReady('log in')
        const payload = {
          identifier,
          email: identifier.includes('@') ? normalizeEmail(identifier) : '',
          username: identifier.includes('@') ? '' : normalizeUsername(identifier),
          password: passwordHash
        }

        const response = await loginUser(payload)

        if (hasAdminAccess(response.user)) {
          throw new Error('Use the admin login form to access administrator tools.')
        }

        this.setUser({
          ...response.user,
          authMode: 'google-sheets',
          pendingRegistration: false
        })

        // Initialize student record on first login or retrieve existing
        try {
          await initializeStudentProfile(this.user.userId)
        } catch (err) {
          console.log('Student record init note:', err.message)
        }

        // Load existing progress from Google Sheets immediately
        try {
          const progressStore = useProgressStore()
          const shouldLoadProgress = shouldUserPersistToDatabase(this.user)
          if (this.user.userId && shouldLoadProgress) {
            await progressStore.loadUserProgress(this.user, { includeFinalSummary: false })
          }
        } catch (err) {
          console.log('Progress load note:', err.message)
        }

        await persistStudentOfflineProfile(this.user, passwordHash, {
          source: 'google-sheets',
          pendingRegistration: false
        })
        return response
      } catch (error) {
        this.error = error.message || 'Unable to log in.'
        throw error
      } finally {
        this.isLoading = false
      }
    },
    async loginAdmin(form) {
      this.isLoading = true
      this.error = ''

      try {
        assertGoogleSheetsReady('log in as admin')

        const identifier = String(form.identifier || form.email || form.username || '').trim()
        const passwordHash = await hashPassword(form.password)
        const payload = {
          identifier,
          email: identifier.includes('@') ? normalizeEmail(identifier) : '',
          username: identifier.includes('@') ? '' : normalizeUsername(identifier),
          password: passwordHash
        }

        const response = await loginAdminUser(payload)

        if (!hasAdminAccess(response.user) || normalizeRole(response.role || response.user?.role) === 'student') {
          throw new Error('Admin access is required.')
        }

        this.setAdminUser({
          ...response.user,
          authMode: 'google-sheets-admin'
        })

        return {
          ...response,
          user: this.adminUser
        }
      } catch (error) {
        this.error = error.message || 'Unable to log in as admin.'
        throw error
      } finally {
        this.isLoading = false
      }
    },
    async restoreSession() {
      if (isDemoBypassEnabled()) {
        const cachedUser = loadSessionUser()
        if (isDemoSessionUser(cachedUser)) {
          this.user = normalizeUser(cachedUser)
          this.adminUser = null
          this.sessionRestored = true
          return this.user
        }

        this.markSessionRestoredEmpty()
        return null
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
          const cachedAdminUser = loadAdminSessionUser()
          this.user = cachedUser ? normalizeUser(cachedUser) : null
          this.adminUser = hasAdminAccess(cachedAdminUser) ? normalizeUser(cachedAdminUser) : null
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
        await clearSessionRecord()
        clearSessionCache()
        this.user = null
        this.adminUser = null
        this.sessionRestored = true
        return
      }

      await clearAllOfflineUserData()
      clearSessionCache()
      this.user = null
      this.adminUser = null
      this.sessionRestored = true
    },
    logoutAdmin() {
      this.error = ''
      this.adminUser = null
      clearAdminSessionCache()
      this.sessionRestored = true
    },
    async promoteOfflineProfile(progressStore = null) {
      if (!this.user || hasAdminAccess(this.user) || this.user.authMode !== 'offline-local') {
        return null
      }

      if (!isBackendConfigured() || !isOnline()) {
        return null
      }

      const offlineProfile =
        (await findOfflineProfileByUserId(this.user.userId || this.user.id)) ||
        (await findOfflineProfileByIdentifier(this.user.email || this.user.username))

      if (!offlineProfile?.passwordHash) {
        return null
      }

      try {
        const response = await signupUser({
          fullName: String(offlineProfile.user?.fullName || '').trim(),
          username: normalizeUsername(offlineProfile.username),
          email: normalizeEmail(offlineProfile.email),
          passwordHash: offlineProfile.passwordHash,
          birthday: String(offlineProfile.user?.birthday || '').trim(),
          section: String(offlineProfile.user?.section || '').trim(),
          role: 'student'
        })

        const previousUser = this.user
        const nextUser = {
          ...response.user,
          authMode: 'google-sheets',
          pendingRegistration: false
        }

        await persistStudentOfflineProfile(nextUser, offlineProfile.passwordHash, {
          source: 'google-sheets',
          pendingRegistration: false
        })

        this.setUser(nextUser, {
          clearPreviousOfflineData: false
        })

        if (progressStore?.adoptAuthenticatedUser) {
          await progressStore.adoptAuthenticatedUser(previousUser, nextUser, {
            markSyncPending: true
          })
        }

        this.lastOfflinePromotionError = ''
        return response
      } catch (error) {
        this.lastOfflinePromotionError =
          error.message || 'Local learner profile could not be registered online yet.'
        return null
      }
    },
    resetDemoSession(options = {}) {
      if (!isDemoBypassEnabled() && !isDemoSessionUser(this.user)) {
        return null
      }

      return this.startDemoSession({
        user: options.user || this.user || {},
        persist: options.persist !== false
      })
    }
  }
})
