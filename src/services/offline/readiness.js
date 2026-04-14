import { reactive } from 'vue'
import { QUEST_BANNERS, STORY_ASSETS } from '@/data/storyArtwork'
import { QUESTS } from '@/services/questManifest'
import { ensureQuestContentLoaded, isSheetBackedQuest } from '@/services/questContent'
import { getMetaValue, setMetaValue } from './metaRepository'
import { loadQuestContentCache } from './questContentCache'

const OFFLINE_META_KEY = 'offlineReadiness'
const OFFLINE_ASSET_CACHE = 'journey-data-offline-assets-v1'
const EXTRA_ASSET_URLS = [
  '/files/journey-module.pdf',
  '/icons/icon-192.svg',
  '/icons/icon-512.svg',
  '/introbackground.png',
  '/manifest.webmanifest',
  '/story-assets/endbackground.png',
  '/story-assets/me.png',
  '/story-assets/section euclid.png',
  '/story-assets/section pascal.png',
  '/story-assets/wiseman.png'
]

function unique(values) {
  return [...new Set(values.map((value) => String(value || '').trim()).filter(Boolean))]
}

export const OFFLINE_ASSET_URLS = unique([
  ...Object.values(STORY_ASSETS),
  ...Object.values(QUEST_BANNERS),
  ...EXTRA_ASSET_URLS
])

function supportsCacheStorage() {
  return typeof caches !== 'undefined'
}

function buildReadyQuestIds({ assetsReady, contentReady }) {
  return QUESTS.filter((quest) => {
    if (!assetsReady) {
      return false
    }

    return !isSheetBackedQuest(quest.id) || contentReady
  }).map((quest) => quest.id)
}

function buildSnapshot(input = {}) {
  const assetsReady = Boolean(input.assetsReady)
  const contentReady = Boolean(input.contentReady)
  const readyQuestIds = buildReadyQuestIds({ assetsReady, contentReady })

  return {
    assetsReady,
    contentReady,
    readyQuestIds,
    pendingQuestIds: QUESTS.map((quest) => quest.id).filter((questId) => !readyQuestIds.includes(questId)),
    preparedAt: String(input.preparedAt || ''),
    assetUrls: unique(Array.isArray(input.assetUrls) ? input.assetUrls : OFFLINE_ASSET_URLS),
    lastError: String(input.lastError || '')
  }
}

async function areAssetsCached(assetUrls = OFFLINE_ASSET_URLS) {
  if (!supportsCacheStorage()) {
    return false
  }

  const cache = await caches.open(OFFLINE_ASSET_CACHE)
  const matches = await Promise.all(assetUrls.map((url) => cache.match(url)))
  return matches.every(Boolean)
}

async function cacheAssets(assetUrls = OFFLINE_ASSET_URLS) {
  if (!supportsCacheStorage()) {
    return {
      success: false,
      failed: assetUrls
    }
  }

  const cache = await caches.open(OFFLINE_ASSET_CACHE)
  const failed = []

  for (const assetUrl of assetUrls) {
    try {
      const response = await fetch(assetUrl, {
        cache: 'reload',
        credentials: 'same-origin'
      })

      if (!response.ok) {
        throw new Error(`Unable to cache ${assetUrl}`)
      }

      await cache.put(assetUrl, response.clone())
    } catch {
      failed.push(assetUrl)
    }
  }

  return {
    success: failed.length === 0,
    failed
  }
}

function applyState(snapshot) {
  offlineReadinessState.assetsReady = Boolean(snapshot.assetsReady)
  offlineReadinessState.contentReady = Boolean(snapshot.contentReady)
  offlineReadinessState.readyQuestIds = Array.isArray(snapshot.readyQuestIds)
    ? [...snapshot.readyQuestIds]
    : []
  offlineReadinessState.pendingQuestIds = Array.isArray(snapshot.pendingQuestIds)
    ? [...snapshot.pendingQuestIds]
    : []
  offlineReadinessState.preparedAt = String(snapshot.preparedAt || '')
  offlineReadinessState.lastError = String(snapshot.lastError || '')
  offlineReadinessState.loaded = true
}

export const offlineReadinessState = reactive({
  loaded: false,
  isPreparing: false,
  assetsReady: false,
  contentReady: false,
  readyQuestIds: [],
  pendingQuestIds: QUESTS.map((quest) => quest.id),
  preparedAt: '',
  lastError: ''
})

export async function loadOfflineReadiness() {
  const cachedContent = await loadQuestContentCache()
  const stored = (await getMetaValue(OFFLINE_META_KEY)) || {}
  const assetUrls =
    Array.isArray(stored.assetUrls) && stored.assetUrls.length ? stored.assetUrls : OFFLINE_ASSET_URLS

  const snapshot = buildSnapshot({
    ...stored,
    assetUrls,
    assetsReady: await areAssetsCached(assetUrls),
    contentReady: Boolean(cachedContent?.items?.length)
  })

  applyState(snapshot)
  return snapshot
}

export async function prepareOfflineMode() {
  if (offlineReadinessState.isPreparing) {
    return offlineReadinessState
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const snapshot = buildSnapshot({
      ...offlineReadinessState,
      lastError: 'Reconnect to prepare this device for offline use.'
    })
    applyState(snapshot)
    return snapshot
  }

  offlineReadinessState.isPreparing = true

  try {
    await ensureQuestContentLoaded()
    const cachedContent = await loadQuestContentCache()
    const assetSummary = await cacheAssets(OFFLINE_ASSET_URLS)
    const snapshot = buildSnapshot({
      assetsReady: assetSummary.success,
      contentReady: Boolean(cachedContent?.items?.length),
      preparedAt: new Date().toISOString(),
      assetUrls: OFFLINE_ASSET_URLS,
      lastError: assetSummary.failed.length
        ? 'Some media could not be cached yet. Try preparing offline mode again while online.'
        : ''
    })

    await setMetaValue(OFFLINE_META_KEY, snapshot)
    applyState(snapshot)
    return snapshot
  } catch (error) {
    const snapshot = buildSnapshot({
      ...offlineReadinessState,
      lastError: error.message || 'Unable to prepare offline mode.'
    })
    applyState(snapshot)
    return snapshot
  } finally {
    offlineReadinessState.isPreparing = false
  }
}

export function isQuestReadyOffline(questId) {
  const normalizedQuestId = String(questId || '').trim()
  return offlineReadinessState.readyQuestIds.includes(normalizedQuestId)
}
