import { STORE, commitTransaction, idbRequest, openDatabase } from './db'

function toPlainRecord(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value))
}

export async function saveProgressRecord(userId, snapshot) {
  const id = String(userId || '').trim()
  if (!id || !snapshot) {
    return false
  }

  const db = await openDatabase()
  if (!db) {
    return false
  }

  const tx = db.transaction(STORE.progressSnapshot, 'readwrite')
  const store = tx.objectStore(STORE.progressSnapshot)
  const plainSnapshot = toPlainRecord(snapshot)
  const revision = Number(snapshot.snapshotRevision || 0)
  store.put({
    userId: id,
    snapshot: { ...plainSnapshot, userId: id },
    savedAt: new Date().toISOString(),
    snapshotRevision: Number.isFinite(revision) ? revision : 0
  })
  await commitTransaction(tx)
  return true
}

export async function loadProgressRecord(userId) {
  const id = String(userId || '').trim()
  if (!id) {
    return null
  }

  const db = await openDatabase()
  if (!db) {
    return null
  }

  const tx = db.transaction(STORE.progressSnapshot, 'readonly')
  const store = tx.objectStore(STORE.progressSnapshot)
  const record = await idbRequest(store.get(id))
  await commitTransaction(tx)

  return record?.snapshot || null
}

export async function clearProgressRecord(userId) {
  const id = String(userId || '').trim()
  if (!id) {
    return
  }

  const db = await openDatabase()
  if (!db) {
    return
  }

  const tx = db.transaction(STORE.progressSnapshot, 'readwrite')
  const store = tx.objectStore(STORE.progressSnapshot)
  store.delete(id)
  await commitTransaction(tx)
}

export async function clearAllProgressRecords() {
  const db = await openDatabase()
  if (!db) {
    return
  }

  const tx = db.transaction(STORE.progressSnapshot, 'readwrite')
  const store = tx.objectStore(STORE.progressSnapshot)
  store.clear()
  await commitTransaction(tx)
}
