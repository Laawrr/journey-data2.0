import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'
import { loadProgressSnapshot as loadProgressSnapshotFromSession, loadSessionUser as loadSessionUserFromSession } from '@/services/sessionCache'
import { recoverStaleInFlightEntries } from './outboxRepository'
import { loadProgressRecord, saveProgressRecord } from './progressRepository'
import { loadSessionRecord, saveSessionRecord } from './sessionRepository'
import { ensureClientInstallId } from './metaRepository'
import { openDatabase } from './db'

function buildIdentityKey(identity = {}) {
  return [String(identity.userId || '').trim(), String(identity.email || '').trim().toLowerCase()].join('|')
}

/**
 * Called once at app startup before router. Restores session + progress from IndexedDB, then sessionStorage fallback.
 */
export async function hydrateOfflineStores(pinia, options = {}) {
  await openDatabase()
  await migrateSessionStorageToIdb()
  await recoverStaleInFlightEntries()
  await ensureClientInstallId()

  const authStore = useAuthStore(pinia)
  const progressStore = useProgressStore(pinia)
  const preferExistingState = options.preferExistingState === true

  const idbUser = await loadSessionRecord()
  const ssUser = loadSessionUserFromSession()
  const user = preferExistingState && authStore.user ? authStore.user : idbUser || ssUser

  if (user && !authStore.user) {
    authStore.applyOfflineHydratedUser(user, { persist: false })
  } else if (!user && !authStore.sessionRestored) {
    authStore.markSessionRestoredEmpty()
  }

  if (authStore.user) {
    if (!progressStore.hasHydratedProgressFor(authStore.user)) {
      const uid = authStore.user.userId || authStore.user.id
      const idbSnap = await loadProgressRecord(uid)
      const ssSnap = loadProgressSnapshotFromSession()
      const snapshot = idbSnap || ssSnap

      if (snapshot && buildIdentityKey(snapshot) === buildIdentityKey(authStore.user)) {
        progressStore.applyOfflineHydratedSnapshot(snapshot, { persist: false })
      }
    }

    await progressStore.reconcileOutboxFromIdb()
  }

  return true
}

/**
 * Import legacy sessionStorage into IDB if IDB was empty (first migration).
 */
export async function migrateSessionStorageToIdb() {
  await openDatabase()

  const idbUser = await loadSessionRecord()
  const ssUser = loadSessionUserFromSession()

  if (!idbUser && ssUser) {
    await saveSessionRecord(ssUser)
  }

  if (ssUser) {
    const uid = ssUser.userId || ssUser.id
    const idbSnap = await loadProgressRecord(uid)
    const ssSnap = loadProgressSnapshotFromSession()

    if (!idbSnap && ssSnap && buildIdentityKey(ssSnap) === buildIdentityKey(ssUser)) {
      await saveProgressRecord(uid, ssSnap)
    }
  }
}

