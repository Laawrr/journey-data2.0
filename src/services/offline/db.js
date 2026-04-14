const DB_NAME = 'journey-data-offline'
export const DB_VERSION = 2

export const STORE = {
  meta: 'meta',
  session: 'session',
  progressSnapshot: 'progressSnapshot',
  outbox: 'outbox',
  questContent: 'questContent',
  offlineProfiles: 'offlineProfiles'
}

let dbPromise = null

function runUpgrade(db, oldVersion) {
  if (oldVersion < 1) {
    if (!db.objectStoreNames.contains(STORE.meta)) {
      db.createObjectStore(STORE.meta, { keyPath: 'key' })
    }
    if (!db.objectStoreNames.contains(STORE.session)) {
      db.createObjectStore(STORE.session, { keyPath: 'key' })
    }
    if (!db.objectStoreNames.contains(STORE.progressSnapshot)) {
      db.createObjectStore(STORE.progressSnapshot, { keyPath: 'userId' })
    }
    if (!db.objectStoreNames.contains(STORE.outbox)) {
      db.createObjectStore(STORE.outbox, { keyPath: 'userId' })
    }
    if (!db.objectStoreNames.contains(STORE.questContent)) {
      db.createObjectStore(STORE.questContent, { keyPath: 'key' })
    }
  }

  if (oldVersion < 2) {
    if (!db.objectStoreNames.contains(STORE.offlineProfiles)) {
      db.createObjectStore(STORE.offlineProfiles, { keyPath: 'profileKey' })
    }
  }
}

export function openDatabase() {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null)
  }

  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      let request
      try {
        request = indexedDB.open(DB_NAME, DB_VERSION)
      } catch {
        dbPromise = null
        resolve(null)
        return
      }

      request.onupgradeneeded = (event) => {
        const db = event.target.result
        const { oldVersion } = event
        try {
          runUpgrade(db, oldVersion)
        } catch {
          // If schema migration fails, disable offline storage rather than
          // permanently breaking the app at startup.
          dbPromise = null
          resolve(null)
        }
      }

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => {
        dbPromise = null
        resolve(null)
      }
    })
  }

  return dbPromise
}

export function getDatabase() {
  return dbPromise
}

export function idbRequest(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('IndexedDB request failed'))
  })
}

export function commitTransaction(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'))
    tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'))
  })
}
