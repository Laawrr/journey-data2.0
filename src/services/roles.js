const ADMIN_ROLES = ['teacher', 'admin']

export function normalizeRole(role = 'student') {
  const normalized = String(role || 'student').trim().toLowerCase()
  return ADMIN_ROLES.includes(normalized) ? normalized : 'student'
}

export function hasAdminAccess(user = null) {
  return ADMIN_ROLES.includes(normalizeRole(user?.role))
}

export function hasFullModuleAccess(user = null) {
  return hasAdminAccess(user)
}

export function canBypassModuleLocks(user = null) {
  return hasFullModuleAccess(user)
}

export function isTeacherPreview(user = null) {
  return canBypassModuleLocks(user)
}

export function getDisplayRole(role = 'student') {
  const normalizedRole = normalizeRole(role)

  switch (normalizedRole) {
    case 'admin':
      return 'Admin'
    case 'teacher':
      return 'Teacher'
    case 'student':
    default:
      return 'Student'
  }
}

export function getUserDisplayRole(user = null) {
  return getDisplayRole(user?.role)
}

export function getPreviewRoleLabel(user = null) {
  return getUserDisplayRole(user)
}

export function isStudentUser(user = null) {
  return normalizeRole(user?.role) === 'student'
}

export function resolveDefaultRouteForUser(user = null) {
  return hasAdminAccess(user) ? '/admin' : '/dashboard'
}
