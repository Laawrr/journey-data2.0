import { requestAction } from './client'

function normalizeUser(user = {}) {
  const userId = user.userId || user.id || ''

  return {
    ...user,
    userId,
    id: userId,
    role: user.role || 'student'
  }
}

export async function signupUser(payload) {
  const response = await requestAction('signupUser', {
    ...payload,
    password: payload.password || payload.passwordHash
  })

  return {
    ...response,
    user: normalizeUser(response.user)
  }
}

export async function loginUser(payload) {
  const response = await requestAction('loginUser', {
    ...payload,
    password: payload.password || payload.passwordHash,
    includeFinalSummary: payload.includeFinalSummary === true
  })

  return {
    ...response,
    user: normalizeUser(response.user)
  }
}

export async function loginAdminUser(payload) {
  const response = await requestAction('loginAdmin', {
    ...payload,
    password: payload.password || payload.passwordHash
  })

  return {
    ...response,
    user: normalizeUser(response.user)
  }
}

export async function ensureDemoStudentUser(payload) {
  return requestAction('ensureDemoStudent', payload)
}

export async function initializeStudentProfile(userId) {
  return requestAction('createStudentRecord', {
    userId
  })
}
