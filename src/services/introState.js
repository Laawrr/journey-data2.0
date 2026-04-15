import { hasAdminAccess, resolveDefaultRouteForUser } from '@/services/roles'

function hasStartedQuestRecord(record = {}) {
  return Boolean(
    record?.started ||
      record?.completed ||
      record?.passed ||
      Number(record?.attempts || 0) > 0 ||
      (record?.answer &&
        (typeof record.answer === 'string'
          ? String(record.answer || '').trim()
          : Object.keys(record.answer || {}).length))
  )
}

export function hasSeenIntro(progress = null, introCompleted = false) {
  if (introCompleted) {
    return true
  }

  if (!progress?.quests) {
    return false
  }

  if (progress.overallStatus && progress.overallStatus !== 'NOT_STARTED') {
    return true
  }

  return Object.values(progress.quests).some((record) => hasStartedQuestRecord(record))
}

export function sanitizeRedirectPath(path = '/dashboard', options = {}) {
  const fallbackPath = String(options.fallbackPath || '/dashboard')
  const allowIntro = options.allowIntro === true
  const redirectPath = String(path || '').trim()

  if (!redirectPath.startsWith('/')) {
    return fallbackPath
  }

  if (
    redirectPath.startsWith('/login') ||
    redirectPath.startsWith('/signup') ||
    (!allowIntro && redirectPath.startsWith('/intro'))
  ) {
    return fallbackPath
  }

  return redirectPath
}

export function resolvePostAuthRoute(
  user = null,
  progress = null,
  redirectPath = '/intro',
  introCompleted = false
) {
  if (hasAdminAccess(user)) {
    const safeAdminRedirect = sanitizeRedirectPath(redirectPath)
    return safeAdminRedirect.startsWith('/admin') ? safeAdminRedirect : resolveDefaultRouteForUser(user)
  }

  const safeRedirect = sanitizeRedirectPath(redirectPath, {
    allowIntro: true,
    fallbackPath: '/intro'
  })

  if (hasSeenIntro(progress, introCompleted)) {
    return safeRedirect
  }

  return {
    name: 'intro',
    query: safeRedirect === '/intro' ? {} : { redirect: safeRedirect }
  }
}

export function resolvePostIntroRoute(redirectPath = '/dashboard') {
  return sanitizeRedirectPath(redirectPath)
}
