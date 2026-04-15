const DEMO_BYPASS_AUTH_ENABLED =
  String(import.meta.env.VITE_DEMO_BYPASS_AUTH || '')
    .trim()
    .toLowerCase() === 'true'

export function normalizeDemoIdentityValue(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
}

function slugifyDemoValue(value, fallback = 'student') {
  const normalized = normalizeDemoIdentityValue(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return normalized || fallback
}

export const DEMO_USER_ID = 'demo-student'

export function isDemoBypassEnabled() {
  return DEMO_BYPASS_AUTH_ENABLED
}

export function normalizeDemoIdentity(input = {}) {
  return {
    username: normalizeDemoIdentityValue(input.username) || 'Demo Student',
    section: normalizeDemoIdentityValue(input.section) || 'Demo Section',
    grade: normalizeDemoIdentityValue(input.grade) || 'Grade 7'
  }
}

export function buildDemoUserId(input = {}) {
  const normalized = normalizeDemoIdentity(input)
  const identitySlug = [
    slugifyDemoValue(normalized.username, 'student'),
    slugifyDemoValue(normalized.section, 'section'),
    slugifyDemoValue(normalized.grade, 'grade')
  ].join('-')

  return `demo-${identitySlug}`
}

export function createDemoSessionUser(input = {}) {
  const normalized = normalizeDemoIdentity(input)
  const userId = buildDemoUserId(normalized)

  return {
    userId,
    id: userId,
    fullName: normalized.username,
    username: normalized.username,
    email: '',
    birthday: '',
    section: normalized.section,
    grade: normalized.grade,
    role: 'student',
    authMode: 'demo'
  }
}

export function isDemoSessionUser(user = null) {
  return Boolean(
    user &&
      (user.authMode === 'demo' ||
        String(user.userId || user.id || '').trim().toLowerCase().startsWith('demo-') ||
        user.userId === DEMO_USER_ID ||
        user.id === DEMO_USER_ID)
  )
}
