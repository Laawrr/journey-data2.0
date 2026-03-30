import { getJson, setJson, storageKeys } from './storage'

const DEMO_TEACHER_ACCOUNT = {
  userId: 'local-teacher-demo',
  id: 'local-teacher-demo',
  fullName: 'Professor Numeria',
  email: 'teacher@numeria.edu',
  passwordHash: '3641c3aac9354aa4b8ac3b3677d7b1a358c535aaafe160ce0821c8f89baa7f03',
  section: 'Faculty',
  role: 'teacher',
  createdAt: '2026-01-01T00:00:00.000Z'
}

function ensureDemoTeacher(users = []) {
  const hasTeacher = users.some((user) => String(user.email || '').trim().toLowerCase() === DEMO_TEACHER_ACCOUNT.email)

  if (hasTeacher) {
    return users
  }

  return [...users, { ...DEMO_TEACHER_ACCOUNT }]
}

export function getLocalUsers() {
  const storedUsers = getJson(storageKeys.localUsers, [])
  const users = ensureDemoTeacher(Array.isArray(storedUsers) ? storedUsers : [])

  if (users.length !== storedUsers.length) {
    saveLocalUsers(users)
  }

  return users
}

export function saveLocalUsers(users) {
  setJson(storageKeys.localUsers, users)
}

export function findLocalUserByEmail(email) {
  const normalizedEmail = String(email).trim().toLowerCase()
  return getLocalUsers().find((user) => user.email === normalizedEmail) || null
}

export function signupLocalUser(payload) {
  const normalizedEmail = String(payload.email).trim().toLowerCase()
  const existingUser = findLocalUserByEmail(normalizedEmail)

  if (existingUser) {
    throw new Error('An account with that email already exists.')
  }

  const users = getLocalUsers()
  const newUser = {
    userId: `local-${Date.now()}`,
    fullName: String(payload.fullName).trim(),
    email: normalizedEmail,
    passwordHash: payload.password || payload.passwordHash,
    section: String(payload.section || '').trim(),
    role: 'student',
    createdAt: new Date().toISOString()
  }

  newUser.id = newUser.userId
  users.push(newUser)
  saveLocalUsers(users)

  return stripSensitiveFields(newUser)
}

export function loginLocalUser(email, passwordHash) {
  const user = findLocalUserByEmail(email)

  if (!user || user.passwordHash !== passwordHash) {
    throw new Error('Incorrect email or password.')
  }

  return stripSensitiveFields(user)
}

function stripSensitiveFields(user) {
  const { passwordHash, ...safeUser } = user
  return safeUser
}
