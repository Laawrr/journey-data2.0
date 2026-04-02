import { openDatabase } from './db'
import { clearAllOutbox, clearOutboxEntry } from './outboxRepository'
import { clearAllProgressRecords, clearProgressRecord, saveProgressRecord } from './progressRepository'
import { clearSessionRecord, saveSessionRecord } from './sessionRepository'

export async function clearAllOfflineUserData() {
  await openDatabase()
  await clearSessionRecord()
  await clearAllProgressRecords()
  await clearAllOutbox()
}

export async function clearOfflineDataForUserId(userId) {
  const id = String(userId || '').trim()
  if (!id) {
    return
  }

  await openDatabase()
  await clearProgressRecord(id)
  await clearOutboxEntry(id)
}

export async function mirrorSessionUserToIdb(user) {
  if (!user) {
    return false
  }

  return saveSessionRecord(user)
}

export async function mirrorProgressSnapshotToIdb(userId, snapshot) {
  const id = String(userId || '').trim()
  if (!id || !snapshot) {
    return false
  }

  return saveProgressRecord(id, snapshot)
}
