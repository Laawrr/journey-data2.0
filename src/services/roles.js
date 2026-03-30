const ADMIN_ROLES = ['teacher', 'admin']

export function normalizeRole(role = 'student') {
  const normalized = String(role || 'student').trim().toLowerCase()
  return ADMIN_ROLES.includes(normalized) ? normalized : 'student'
}

export function hasAdminAccess(user = null) {
  return ADMIN_ROLES.includes(normalizeRole(user?.role))
}

export function isStudentUser(user = null) {
  return normalizeRole(user?.role) === 'student'
}

export function resolveDefaultRouteForUser(user = null) {
  return hasAdminAccess(user) ? '/admin' : '/dashboard'
}
