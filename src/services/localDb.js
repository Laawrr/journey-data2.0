import { getJson, removeValue, setJson, storageKeys } from './storage'

const DEMO_TEACHER_ACCOUNT = {
  userId: 'local-teacher-demo',
  id: 'local-teacher-demo',
  fullName: 'Professor Numeria',
  username: 'profnumeria',
  email: 'teacher@numeria.edu',
  birthday: '1985-01-01',
  passwordHash: '3641c3aac9354aa4b8ac3b3677d7b1a358c535aaafe160ce0821c8f89baa7f03',
  section: 'Faculty',
  role: 'teacher',
  accountStatus: 'ACTIVE',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z'
}

const DEMO_UNLOCKED_STUDENT_ACCOUNT = {
  userId: 'local-student-unlocked',
  id: 'local-student-unlocked',
  fullName: 'Quest Master Demo',
  username: 'allquests',
  email: 'allquests@numeria.edu',
  birthday: '2005-01-01',
  passwordHash: '57d59b5474e243f9bccf184641dca930d661930abe64a8db08a11623f78b0dd2',
  section: 'Demo',
  role: 'student',
  accountStatus: 'ACTIVE',
  createdAt: '2026-03-30T00:00:00.000Z',
  updatedAt: '2026-03-30T00:00:00.000Z'
}

export const UNLOCKED_DEMO_LOGIN = {
  email: DEMO_UNLOCKED_STUDENT_ACCOUNT.email,
  username: DEMO_UNLOCKED_STUDENT_ACCOUNT.username,
  password: 'UnlockAll123!'
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

function normalizeUsername(username) {
  return String(username || '')
    .trim()
    .toLowerCase()
}

function buildUsernameBase(input = {}) {
  const explicitUsername = normalizeUsername(input.username)

  if (explicitUsername) {
    return explicitUsername
  }

  const emailBase = normalizeEmail(input.email).split('@')[0]

  if (emailBase) {
    return emailBase.replace(/[^a-z0-9._-]+/g, '')
  }

  return String(input.fullName || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '')
}

function normalizeAccountStatus(status) {
  return String(status || 'ACTIVE').trim().toUpperCase() === 'BANNED' ? 'BANNED' : 'ACTIVE'
}

function ensureUniqueUsername(baseUsername, existingUsernames = new Set()) {
  const fallbackBase = String(baseUsername || 'student').trim() || 'student'
  let candidate = fallbackBase
  let counter = 1

  while (existingUsernames.has(candidate)) {
    candidate = `${fallbackBase}${counter}`
    counter += 1
  }

  existingUsernames.add(candidate)
  return candidate
}

function normalizeLocalUsers(users = []) {
  const reservedUsernames = new Set()

  return users.map((user, index) => {
    const normalizedUserId = String(user.userId || user.id || `local-user-${index}`).trim()

    return {
      ...user,
      userId: normalizedUserId,
      id: normalizedUserId,
      fullName: String(user.fullName || '').trim(),
      email: normalizeEmail(user.email),
      username: ensureUniqueUsername(buildUsernameBase(user), reservedUsernames),
      birthday: String(user.birthday || '').trim(),
      section: String(user.section || '').trim(),
      role: String(user.role || 'student').trim().toLowerCase() || 'student',
      accountStatus: normalizeAccountStatus(user.accountStatus),
      createdAt: String(user.createdAt || '').trim(),
      updatedAt: String(user.updatedAt || user.createdAt || '').trim()
    }
  })
}

function ensureDemoTeacher(users = []) {
  const hasTeacher = users.some((user) => normalizeEmail(user.email) === DEMO_TEACHER_ACCOUNT.email)

  if (hasTeacher) {
    return users
  }

  return [...users, { ...DEMO_TEACHER_ACCOUNT }]
}

function ensureUnlockedDemoStudent(users = []) {
  const hasUnlockedDemo = users.some(
    (user) => normalizeEmail(user.email) === DEMO_UNLOCKED_STUDENT_ACCOUNT.email
  )

  if (hasUnlockedDemo) {
    return users
  }

  return [...users, { ...DEMO_UNLOCKED_STUDENT_ACCOUNT }]
}

export function getLocalUsers() {
  const storedUsers = getJson(storageKeys.localUsers, [])
  const baseUsers = Array.isArray(storedUsers) ? storedUsers : []
  const usersWithDemos = ensureUnlockedDemoStudent(ensureDemoTeacher(baseUsers))
  const users = normalizeLocalUsers(usersWithDemos)

  if (JSON.stringify(users) !== JSON.stringify(usersWithDemos)) {
    saveLocalUsers(users)
  }

  return users
}

export function saveLocalUsers(users) {
  setJson(storageKeys.localUsers, users)
}

export function findLocalUserByEmail(email) {
  const normalizedEmail = normalizeEmail(email)
  return getLocalUsers().find((user) => user.email === normalizedEmail) || null
}

export function findLocalUserByUsername(username) {
  const normalizedUsername = normalizeUsername(username)
  return getLocalUsers().find((user) => user.username === normalizedUsername) || null
}

export function signupLocalUser(payload) {
  const normalizedEmail = normalizeEmail(payload.email)
  const normalizedUsername = normalizeUsername(payload.username)
  const existingUser = findLocalUserByEmail(normalizedEmail)
  const existingUsername = findLocalUserByUsername(normalizedUsername)

  if (existingUser) {
    throw new Error('An account with that email already exists.')
  }

  if (existingUsername) {
    throw new Error('That username is already taken.')
  }

  const users = getLocalUsers()
  const newUser = {
    userId: `local-${Date.now()}`,
    fullName: String(payload.fullName).trim(),
    username: normalizedUsername,
    email: normalizedEmail,
    birthday: String(payload.birthday || '').trim(),
    passwordHash: payload.password || payload.passwordHash,
    section: String(payload.section || '').trim(),
    role: 'student',
    accountStatus: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  newUser.id = newUser.userId
  users.push(newUser)
  saveLocalUsers(users)

  return stripSensitiveFields(newUser)
}

export function loginLocalUser(identifier, passwordHash) {
  const normalizedIdentifier = String(identifier || '').trim()
  const user = normalizedIdentifier.includes('@')
    ? findLocalUserByEmail(normalizedIdentifier)
    : findLocalUserByUsername(normalizedIdentifier)

  if (user?.accountStatus === 'BANNED') {
    throw new Error('This account has been banned by the teacher.')
  }

  if (!user || user.passwordHash !== passwordHash) {
    throw new Error('Incorrect username/email or password.')
  }

  return stripSensitiveFields(user)
}

export function isUnlockedDemoIdentifier(identifier = '') {
  const normalizedIdentifier = String(identifier || '').trim().toLowerCase()

  return (
    normalizedIdentifier === DEMO_UNLOCKED_STUDENT_ACCOUNT.email ||
    normalizedIdentifier === DEMO_UNLOCKED_STUDENT_ACCOUNT.username
  )
}

function getMutableStudentIndex(users, userId) {
  return users.findIndex(
    (user) => String(user.userId || user.id || '') === String(userId) && String(user.role || '') === 'student'
  )
}

function assertUniqueStudentIdentity(users, userId, email, username) {
  const hasEmailConflict = users.some(
    (user) => user.userId !== userId && user.email === email
  )
  const hasUsernameConflict = users.some(
    (user) => user.userId !== userId && user.username === username
  )

  if (hasEmailConflict) {
    throw new Error('An account with that email already exists.')
  }

  if (hasUsernameConflict) {
    throw new Error('That username is already taken.')
  }
}

function migrateStudentStorage(previousEmail, nextEmail) {
  const fromEmail = normalizeEmail(previousEmail)
  const toEmail = normalizeEmail(nextEmail)

  if (!fromEmail || !toEmail || fromEmail === toEmail) {
    return
  }

  const keysToMove = [
    [storageKeys.progress(fromEmail), storageKeys.progress(toEmail)],
    [storageKeys.questData(fromEmail), storageKeys.questData(toEmail)],
    [storageKeys.summary(fromEmail), storageKeys.summary(toEmail)],
    [storageKeys.pendingSync(fromEmail), storageKeys.pendingSync(toEmail)],
    [storageKeys.introSeen(fromEmail), storageKeys.introSeen(toEmail)]
  ]

  keysToMove.forEach(([oldKey, newKey]) => {
    const value = getJson(oldKey, null)

    if (value !== null) {
      setJson(newKey, value)
      removeValue(oldKey)
    }
  })
}

function clearStudentStorage(email) {
  const normalizedEmail = normalizeEmail(email)

  if (!normalizedEmail) {
    return
  }

  ;[
    storageKeys.progress(normalizedEmail),
    storageKeys.questData(normalizedEmail),
    storageKeys.summary(normalizedEmail),
    storageKeys.pendingSync(normalizedEmail),
    storageKeys.introSeen(normalizedEmail)
  ].forEach((key) => removeValue(key))
}

export function createLocalStudent(payload) {
  const users = getLocalUsers()
  const normalizedEmail = normalizeEmail(payload.email)
  const normalizedUsername = normalizeUsername(payload.username)

  assertUniqueStudentIdentity(users, '', normalizedEmail, normalizedUsername)

  const now = new Date().toISOString()
  const newUser = {
    userId: `local-${Date.now()}`,
    id: `local-${Date.now()}`,
    fullName: String(payload.fullName || '').trim(),
    username: normalizedUsername,
    email: normalizedEmail,
    birthday: String(payload.birthday || '').trim(),
    passwordHash: payload.passwordHash || payload.password || '',
    section: String(payload.section || '').trim(),
    role: 'student',
    accountStatus: normalizeAccountStatus(payload.accountStatus),
    createdAt: now,
    updatedAt: now
  }

  newUser.id = newUser.userId
  users.push(newUser)
  saveLocalUsers(users)

  return stripSensitiveFields(newUser)
}

export function updateLocalStudent(userId, payload = {}) {
  const users = getLocalUsers()
  const studentIndex = getMutableStudentIndex(users, userId)

  if (studentIndex === -1) {
    throw new Error('Student record not found.')
  }

  const currentStudent = users[studentIndex]
  const normalizedEmail = normalizeEmail(payload.email || currentStudent.email)
  const normalizedUsername = normalizeUsername(payload.username || currentStudent.username)

  assertUniqueStudentIdentity(users, currentStudent.userId, normalizedEmail, normalizedUsername)

  const updatedStudent = {
    ...currentStudent,
    fullName: String(payload.fullName || currentStudent.fullName).trim(),
    username: normalizedUsername,
    email: normalizedEmail,
    birthday: String(payload.birthday || currentStudent.birthday).trim(),
    section: String(payload.section || currentStudent.section).trim(),
    accountStatus: normalizeAccountStatus(payload.accountStatus || currentStudent.accountStatus),
    updatedAt: new Date().toISOString()
  }

  if (payload.passwordHash || payload.password) {
    updatedStudent.passwordHash = payload.passwordHash || payload.password
  }

  users[studentIndex] = updatedStudent
  saveLocalUsers(users)
  migrateStudentStorage(currentStudent.email, updatedStudent.email)

  return stripSensitiveFields(updatedStudent)
}

export function setLocalStudentStatus(userId, accountStatus) {
  return updateLocalStudent(userId, {
    accountStatus
  })
}

export function deleteLocalStudent(userId) {
  const users = getLocalUsers()
  const studentIndex = getMutableStudentIndex(users, userId)

  if (studentIndex === -1) {
    throw new Error('Student record not found.')
  }

  const [removedStudent] = users.splice(studentIndex, 1)
  saveLocalUsers(users)
  clearStudentStorage(removedStudent.email)

  return stripSensitiveFields(removedStudent)
}

function stripSensitiveFields(user) {
  const { passwordHash, ...safeUser } = user
  return safeUser
}
