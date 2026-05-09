import { mirrorProgressSnapshotToIdb, mirrorSessionUserToIdb } from '@/services/offline/lifecycle'

const SESSION_CACHE_KEY = 'journey-data:session'

function getSessionStorage() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.sessionStorage
  } catch (error) {
    return null
  }
}

function readSessionCache() {
  const storage = getSessionStorage()

  if (!storage) {
    return {}
  }

  try {
    const rawValue = storage.getItem(SESSION_CACHE_KEY)
    return rawValue ? JSON.parse(rawValue) || {} : {}
  } catch (error) {
    return {}
  }
}

function writeSessionCache(nextValue) {
  const storage = getSessionStorage()

  if (!storage) {
    return
  }

  try {
    if (!nextValue || typeof nextValue !== 'object' || !Object.keys(nextValue).length) {
      storage.removeItem(SESSION_CACHE_KEY)
      return
    }

    storage.setItem(SESSION_CACHE_KEY, JSON.stringify(nextValue))
  } catch (error) {
    // Ignore storage failures and continue with in-memory state.
  }
}

function patchSessionCache(partialValue) {
  const currentValue = readSessionCache()
  const nextValue = {
    ...currentValue,
    ...partialValue
  }

  Object.keys(nextValue).forEach((key) => {
    if (nextValue[key] === undefined || nextValue[key] === null || nextValue[key] === '') {
      delete nextValue[key]
    }
  })

  writeSessionCache(nextValue)
}

export function loadSessionUser() {
  return readSessionCache().user || null
}

export function loadAdminSessionUser() {
  return readSessionCache().adminUser || null
}

export function saveSessionUser(user) {
  patchSessionCache({
    user: user || null
  })

  if (user) {
    void mirrorSessionUserToIdb(user).catch(() => {})
  }
}

export function saveAdminSessionUser(user) {
  patchSessionCache({
    adminUser: user || null
  })
}

export function clearAdminSessionCache() {
  patchSessionCache({
    adminUser: null
  })
}

export function loadProgressSnapshot() {
  return readSessionCache().progressSnapshot || null
}

export function saveProgressSnapshot(snapshot) {
  patchSessionCache({
    progressSnapshot: snapshot || null
  })

  const userId = snapshot?.userId
  if (userId && snapshot) {
    void mirrorProgressSnapshotToIdb(userId, snapshot).catch(() => {})
  }
}

export function clearSessionCache() {
  writeSessionCache({})
}
