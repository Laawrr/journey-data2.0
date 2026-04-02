import { STORE, commitTransaction, idbRequest, openDatabase } from './db'

const QUEST_CONTENT_KEY = 'sheet-v1'

export async function saveQuestContentCache(payload) {
  const db = await openDatabase()
  if (!db) {
    return false
  }

  const tx = db.transaction(STORE.questContent, 'readwrite')
  const store = tx.objectStore(STORE.questContent)
  store.put({
    key: QUEST_CONTENT_KEY,
    items: Array.isArray(payload.items) ? payload.items : [],
    fetchedAt: payload.fetchedAt || new Date().toISOString(),
    source: payload.source || 'sheet'
  })
  await commitTransaction(tx)
  return true
}

export async function loadQuestContentCache() {
  const db = await openDatabase()
  if (!db) {
    return null
  }

  const tx = db.transaction(STORE.questContent, 'readonly')
  const store = tx.objectStore(STORE.questContent)
  const row = await idbRequest(store.get(QUEST_CONTENT_KEY))
  await commitTransaction(tx)

  if (!row || !Array.isArray(row.items)) {
    return null
  }

  return {
    items: row.items,
    fetchedAt: row.fetchedAt || '',
    source: row.source || 'sheet'
  }
}

export async function clearQuestContentCache() {
  const db = await openDatabase()
  if (!db) {
    return
  }

  const tx = db.transaction(STORE.questContent, 'readwrite')
  const store = tx.objectStore(STORE.questContent)
  store.delete(QUEST_CONTENT_KEY)
  await commitTransaction(tx)
}
