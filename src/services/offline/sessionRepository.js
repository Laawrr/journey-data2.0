import { STORE, commitTransaction, idbRequest, openDatabase } from './db'

const SESSION_KEY = 'current'

function toPlainRecord(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value))
}

export async function saveSessionRecord(user) {
  const db = await openDatabase()
  if (!db || !user) {
    return false
  }

  const tx = db.transaction(STORE.session, 'readwrite')
  const store = tx.objectStore(STORE.session)
  const plainUser = toPlainRecord(user)
  store.put({
    key: SESSION_KEY,
    user: plainUser,
    savedAt: new Date().toISOString()
  })
  await commitTransaction(tx)
  return true
}

export async function loadSessionRecord() {
  const db = await openDatabase()
  if (!db) {
    return null
  }

  const tx = db.transaction(STORE.session, 'readonly')
  const store = tx.objectStore(STORE.session)
  const record = await idbRequest(store.get(SESSION_KEY))
  await commitTransaction(tx)

  return record?.user || null
}

export async function clearSessionRecord() {
  const db = await openDatabase()
  if (!db) {
    return
  }

  const tx = db.transaction(STORE.session, 'readwrite')
  const store = tx.objectStore(STORE.session)
  store.delete(SESSION_KEY)
  await commitTransaction(tx)
}
