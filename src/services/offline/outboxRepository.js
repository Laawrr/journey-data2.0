import { STORE, commitTransaction, idbRequest, openDatabase } from './db'

/**
 * One coalesced row per user. syncUserJourney is retried with live Pinia state at flush time;
 * this row tracks durability, status, and merged quest id hints.
 */
const DEFAULT_IN_FLIGHT_STALE_MS = 2 * 60 * 1000 // 2 minutes

function isoNow() {
  return new Date().toISOString()
}

function toMs(value) {
  const ms = Date.parse(String(value || ''))
  return Number.isFinite(ms) ? ms : NaN
}

function isInFlightStale(row, staleMs = DEFAULT_IN_FLIGHT_STALE_MS) {
  const startedAtMs = toMs(row?.inFlightStartedAt)
  const fallbackMs = toMs(row?.lastAttemptAt) || toMs(row?.updatedAt)
  const referenceMs = Number.isFinite(startedAtMs) ? startedAtMs : fallbackMs

  // If we cannot parse timestamps, err on the side of recovery.
  if (!Number.isFinite(referenceMs)) {
    return true
  }

  return Date.now() - referenceMs > staleMs
}

export async function upsertOutboxEntry(userId, entry) {
  const id = String(userId || '').trim()
  if (!id) {
    return false
  }

  const db = await openDatabase()
  if (!db) {
    return false
  }

  const tx = db.transaction(STORE.outbox, 'readwrite')
  const store = tx.objectStore(STORE.outbox)
  const existing = await idbRequest(store.get(id))

  const now = isoNow()
  const preserveInFlight =
    existing?.status === 'in_flight' && String(entry?.status || '').trim() === 'pending'

  const nextStatus = preserveInFlight ? 'in_flight' : entry.status || existing?.status || 'pending'

  const includeFinalSummaryFromEntry =
    entry.includeFinalSummary !== undefined ? Boolean(entry.includeFinalSummary) : null
  const includeFinalSummaryFromExisting = existing?.includeFinalSummary ?? false

  const merged = {
    userId: id,
    email:
      entry.email !== undefined
        ? String(entry.email || '').trim()
        : String(existing?.email || '').trim(),
    status: nextStatus,
    pendingQuestSyncIds:
      entry.pendingQuestSyncIds !== undefined
        ? mergeQuestIds(existing?.pendingQuestSyncIds, entry.pendingQuestSyncIds)
        : existing?.pendingQuestSyncIds || [],
    includeFinalSummary:
      includeFinalSummaryFromEntry !== null
        ? includeFinalSummaryFromEntry || Boolean(includeFinalSummaryFromExisting)
        : Boolean(includeFinalSummaryFromExisting),
    progressRevision: Math.max(
      Number(entry.progressRevision || 0),
      Number(existing?.progressRevision || 0)
    ),
    attempts: entry.attempts ?? existing?.attempts ?? 0,
    lastAttemptAt: entry.lastAttemptAt ?? existing?.lastAttemptAt ?? null,
    lastError: (() => {
      if (entry.lastError === undefined) {
        return existing?.lastError || ''
      }

      // Avoid clearing error strings on coalescing writes that pass ''.
      const candidate = String(entry.lastError || '')
      return candidate ? candidate : existing?.lastError || ''
    })(),
    enqueuedAt: entry.enqueuedAt || existing?.enqueuedAt || now,
    lockToken:
      nextStatus === 'in_flight'
        ? preserveInFlight
          ? existing?.lockToken ?? null
          : entry.lockToken ?? existing?.lockToken ?? null
        : null,
    inFlightStartedAt:
      nextStatus === 'in_flight'
        ? preserveInFlight
          ? existing?.inFlightStartedAt ?? null
          : entry.inFlightStartedAt ?? existing?.inFlightStartedAt ?? null
        : null,
    updatedAt: now
  }

  store.put(merged)
  await commitTransaction(tx)
  return true
}

function mergeQuestIds(a, b) {
  const set = new Set([
    ...(Array.isArray(a) ? a : []),
    ...(Array.isArray(b) ? b : [])
  ])
  return [...set].map((item) => String(item || '').trim()).filter(Boolean)
}

export async function loadOutboxEntry(userId) {
  const id = String(userId || '').trim()
  if (!id) {
    return null
  }

  const db = await openDatabase()
  if (!db) {
    return null
  }

  const tx = db.transaction(STORE.outbox, 'readonly')
  const store = tx.objectStore(STORE.outbox)
  const row = await idbRequest(store.get(id))
  await commitTransaction(tx)
  return row || null
}

export async function markOutboxInFlight(userId, lockToken, options = {}) {
  const id = String(userId || '').trim()
  const token = String(lockToken || '').trim()

  if (!id || !token) {
    return false
  }

  const db = await openDatabase()
  if (!db) {
    return false
  }

  const staleMs =
    Number.isFinite(options.staleMs) && options.staleMs > 0
      ? Number(options.staleMs)
      : DEFAULT_IN_FLIGHT_STALE_MS

  const tx = db.transaction(STORE.outbox, 'readwrite')
  const store = tx.objectStore(STORE.outbox)
  const existing = await idbRequest(store.get(id))

  if (!existing) {
    await commitTransaction(tx)
    return false
  }

  if (existing.status === 'in_flight' && !isInFlightStale(existing, staleMs)) {
    await commitTransaction(tx)
    return false
  }

  const now = isoNow()
  store.put({
    ...existing,
    status: 'in_flight',
    lockToken: token,
    inFlightStartedAt: now,
    lastAttemptAt: now,
    updatedAt: now
  })

  await commitTransaction(tx)
  return true
}

export async function markOutboxFailed(userId, lockToken, errorMessage) {
  const id = String(userId || '').trim()
  const token = lockToken ? String(lockToken || '').trim() : null

  if (!id) {
    return false
  }

  const db = await openDatabase()
  if (!db) {
    return false
  }

  const tx = db.transaction(STORE.outbox, 'readwrite')
  const store = tx.objectStore(STORE.outbox)
  const existing = await idbRequest(store.get(id))

  if (!existing) {
    await commitTransaction(tx)
    return false
  }

  if (token && existing.lockToken !== token) {
    await commitTransaction(tx)
    return false
  }

  const now = isoNow()
  store.put({
    ...existing,
    status: 'failed',
    lockToken: null,
    inFlightStartedAt: null,
    lastAttemptAt: now,
    updatedAt: now,
    attempts: (existing.attempts || 0) + 1,
    lastError: String(errorMessage || '')
  })

  await commitTransaction(tx)
  return true
}

export async function clearOutboxEntry(userId, lockToken = null) {
  const id = String(userId || '').trim()
  const token = lockToken ? String(lockToken || '').trim() : null
  if (!id) {
    return false
  }

  const db = await openDatabase()
  if (!db) {
    return false
  }

  const tx = db.transaction(STORE.outbox, 'readwrite')
  const store = tx.objectStore(STORE.outbox)
  const existing = await idbRequest(store.get(id))

  if (!existing) {
    await commitTransaction(tx)
    return false
  }

  if (token && existing.lockToken !== token) {
    await commitTransaction(tx)
    return false
  }

  store.delete(id)
  await commitTransaction(tx)
  return true
}

export async function transitionOutboxInFlightToPending(
  userId,
  lockToken,
  { pendingQuestSyncIds = [], includeFinalSummary = false, progressRevision = 0 } = {}
) {
  const id = String(userId || '').trim()
  const token = String(lockToken || '').trim()

  if (!id || !token) {
    return false
  }

  const db = await openDatabase()
  if (!db) {
    return false
  }

  const tx = db.transaction(STORE.outbox, 'readwrite')
  const store = tx.objectStore(STORE.outbox)
  const existing = await idbRequest(store.get(id))

  if (!existing) {
    await commitTransaction(tx)
    return false
  }

  if (existing.status !== 'in_flight' || existing.lockToken !== token) {
    await commitTransaction(tx)
    return false
  }

  const now = isoNow()
  store.put({
    ...existing,
    status: 'pending',
    lockToken: null,
    inFlightStartedAt: null,
    pendingQuestSyncIds: mergeQuestIds([], pendingQuestSyncIds),
    includeFinalSummary: Boolean(includeFinalSummary) || Boolean(existing.includeFinalSummary),
    progressRevision: Math.max(Number(progressRevision || 0), Number(existing.progressRevision || 0)),
    lastError: existing.lastError || '',
    updatedAt: now
  })

  await commitTransaction(tx)
  return true
}

export async function clearAllOutbox() {
  const db = await openDatabase()
  if (!db) {
    return
  }

  const tx = db.transaction(STORE.outbox, 'readwrite')
  const store = tx.objectStore(STORE.outbox)
  store.clear()
  await commitTransaction(tx)
}

/**
 * Reset stale in_flight rows to pending (crash during fetch).
 */
export async function recoverStaleInFlightEntries() {
  const db = await openDatabase()
  if (!db) {
    return
  }

  const tx = db.transaction(STORE.outbox, 'readwrite')
  const store = tx.objectStore(STORE.outbox)

  let rows = []
  try {
    rows = (await idbRequest(store.getAll())) || []
  } catch {
    rows = []
  }

  if (Array.isArray(rows)) {
    rows.forEach((row) => {
      if (row?.status !== 'in_flight') {
        return
      }

      if (!isInFlightStale(row, DEFAULT_IN_FLIGHT_STALE_MS)) {
        return
      }

      store.put({
        ...row,
        status: 'pending',
        lockToken: null,
        inFlightStartedAt: null,
        lastError: row.lastError || 'Recovered after interrupted sync.',
        updatedAt: isoNow()
      })
    })
  }

  await commitTransaction(tx)
}
