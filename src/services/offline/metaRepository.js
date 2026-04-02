import { STORE, commitTransaction, idbRequest, openDatabase } from './db'

function metaRecord(key, value) {
  return { key, value }
}

export async function getMetaValue(key) {
  const db = await openDatabase()
  if (!db) {
    return null
  }

  const tx = db.transaction(STORE.meta, 'readonly')
  const store = tx.objectStore(STORE.meta)
  const row = await idbRequest(store.get(key))
  await commitTransaction(tx)
  return row?.value ?? null
}

export async function setMetaValue(key, value) {
  const db = await openDatabase()
  if (!db) {
    return false
  }

  const tx = db.transaction(STORE.meta, 'readwrite')
  const store = tx.objectStore(STORE.meta)
  store.put(metaRecord(key, value))
  await commitTransaction(tx)
  return true
}

export async function ensureClientInstallId() {
  let id = await getMetaValue('clientInstallId')
  if (!id || typeof id !== 'string') {
    id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `cid-${Date.now()}-${Math.random().toString(16).slice(2)}`
    await setMetaValue('clientInstallId', id)
  }
  await setMetaValue('schemaVersion', 1)
  await setMetaValue('lastUpdatedAt', new Date().toISOString())
  return id
}
