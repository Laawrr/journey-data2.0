import { STORE, commitTransaction, idbRequest, openDatabase } from './db'

function toText(value) {
  return value === undefined || value === null ? '' : String(value).trim()
}

function normalizeEmail(value) {
  return toText(value).toLowerCase()
}

function normalizeUsername(value) {
  return toText(value).toLowerCase()
}

function buildProfileKey(profile = {}) {
  return (
    toText(profile.profileKey) ||
    toText(profile.userId) ||
    normalizeEmail(profile.email) ||
    normalizeUsername(profile.username)
  )
}

function normalizeProfile(profile = {}) {
  const user = profile.user && typeof profile.user === 'object' ? { ...profile.user } : {}
  const userId = toText(profile.userId || user.userId || user.id)
  const email = normalizeEmail(profile.email || user.email)
  const username = normalizeUsername(profile.username || user.username)
  const profileKey = buildProfileKey({
    profileKey: profile.profileKey,
    userId,
    email,
    username
  })

  return {
    profileKey,
    userId,
    email,
    username,
    passwordHash: toText(profile.passwordHash),
    source: toText(profile.source) || 'google-sheets',
    pendingRegistration: Boolean(profile.pendingRegistration),
    createdAt: toText(profile.createdAt) || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastSyncAttemptAt: toText(profile.lastSyncAttemptAt),
    lastSyncError: toText(profile.lastSyncError),
    user: {
      ...user,
      userId,
      id: userId,
      email,
      username
    }
  }
}

async function getProfileStore(mode = 'readonly') {
  const db = await openDatabase()
  if (!db || !db.objectStoreNames.contains(STORE.offlineProfiles)) {
    return null
  }

  const tx = db.transaction(STORE.offlineProfiles, mode)
  return {
    tx,
    store: tx.objectStore(STORE.offlineProfiles)
  }
}

export async function saveOfflineProfile(profile) {
  const normalized = normalizeProfile(profile)
  if (!normalized.profileKey) {
    return false
  }

  const target = await getProfileStore('readwrite')
  if (!target) {
    return false
  }

  target.store.put(normalized)
  await commitTransaction(target.tx)
  return normalized
}

export async function listOfflineProfiles() {
  const target = await getProfileStore('readonly')
  if (!target) {
    return []
  }

  const rows = (await idbRequest(target.store.getAll())) || []
  await commitTransaction(target.tx)
  return rows.map((row) => normalizeProfile(row))
}

export async function findOfflineProfileByIdentifier(identifier) {
  const normalizedIdentifier = toText(identifier).toLowerCase()
  if (!normalizedIdentifier) {
    return null
  }

  const profiles = await listOfflineProfiles()
  return (
    profiles.find(
      (profile) =>
        profile.email === normalizedIdentifier || profile.username === normalizedIdentifier
    ) || null
  )
}

export async function findOfflineProfileByUserId(userId) {
  const normalizedId = toText(userId)
  if (!normalizedId) {
    return null
  }

  const profiles = await listOfflineProfiles()
  return profiles.find((profile) => profile.userId === normalizedId) || null
}

export async function clearOfflineProfile(profileKey) {
  const normalizedKey = toText(profileKey)
  if (!normalizedKey) {
    return false
  }

  const target = await getProfileStore('readwrite')
  if (!target) {
    return false
  }

  target.store.delete(normalizedKey)
  await commitTransaction(target.tx)
  return true
}
