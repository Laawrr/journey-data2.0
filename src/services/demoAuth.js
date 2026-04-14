const DEMO_BYPASS_AUTH_ENABLED =
  String(import.meta.env.VITE_DEMO_BYPASS_AUTH || '')
    .trim()
    .toLowerCase() === 'true'

const DEMO_USER = Object.freeze({
  userId: 'demo-student',
  id: 'demo-student',
  fullName: 'Demo Student',
  username: 'demo.student',
  email: 'demo.student@journey.local',
  birthday: '',
  section: 'Demo Section',
  role: 'student',
  authMode: 'demo'
})

export const DEMO_USER_ID = DEMO_USER.userId

export function isDemoBypassEnabled() {
  return DEMO_BYPASS_AUTH_ENABLED
}

export function createDemoSessionUser() {
  return {
    ...DEMO_USER
  }
}

export function isDemoSessionUser(user = null) {
  return Boolean(user && (user.authMode === 'demo' || user.userId === DEMO_USER_ID || user.id === DEMO_USER_ID))
}
