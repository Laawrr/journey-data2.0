import { getJson, removeValue, setJson, storageKeys } from '@/services/storage'
import { hasAdminAccess, resolveDefaultRouteForUser } from '@/services/roles'

function normalizeIdentity(value) {
  return String(value || '').trim().toLowerCase()
}

export function resolveIntroIdentity(user = null) {
  const userId = normalizeIdentity(user?.userId || user?.id)
  const email = normalizeIdentity(user?.email)
  return userId || email
}

export function getIntroStorageKey(user = null) {
  const identity = resolveIntroIdentity(user)
  return identity ? storageKeys.introSeen(identity) : ''
}

export function hasSeenIntro(user = null) {
  const key = getIntroStorageKey(user)

  if (!key) {
    return false
  }

  const storedValue = getJson(key, null)
  return storedValue === true || Boolean(storedValue?.seen)
}

export function markIntroSeen(user = null) {
  const key = getIntroStorageKey(user)

  if (!key) {
    return false
  }

  return setJson(key, {
    seen: true,
    seenAt: new Date().toISOString()
  })
}

export function clearIntroSeen(user = null) {
  const key = getIntroStorageKey(user)

  if (!key) {
    return
  }

  removeValue(key)
}

export function sanitizeRedirectPath(path = '/dashboard') {
  const redirectPath = String(path || '').trim()

  if (!redirectPath.startsWith('/')) {
    return '/dashboard'
  }

  if (
    redirectPath.startsWith('/login') ||
    redirectPath.startsWith('/signup') ||
    redirectPath.startsWith('/intro')
  ) {
    return '/dashboard'
  }

  return redirectPath
}

export function resolvePostAuthRoute(user = null, redirectPath = '/dashboard') {
  if (hasAdminAccess(user)) {
    const safeAdminRedirect = sanitizeRedirectPath(redirectPath)
    return safeAdminRedirect.startsWith('/admin') ? safeAdminRedirect : resolveDefaultRouteForUser(user)
  }

  const safeRedirect = sanitizeRedirectPath(redirectPath)

  if (hasSeenIntro(user)) {
    return safeRedirect
  }

  return {
    name: 'intro',
    query: safeRedirect === '/dashboard' ? {} : { redirect: safeRedirect }
  }
}

export function resolvePostIntroRoute(redirectPath = '/dashboard') {
  return sanitizeRedirectPath(redirectPath)
}
