import { requestAction } from './client'

function buildAdminPayload(user = {}, payload = {}) {
  return {
    requestingUserId: user.userId || user.id || '',
    requestingEmail: user.email || '',
    requestingRole: user.role || 'student',
    ...payload
  }
}

export async function getAdminSummary(user, filters = {}) {
  return requestAction('getAdminSummary', buildAdminPayload(user, filters))
}

export async function getAllStudents(user, filters = {}) {
  return requestAction('getAllStudents', buildAdminPayload(user, filters))
}

export async function getStudentDetails(user, studentId) {
  return requestAction(
    'getStudentDetails',
    buildAdminPayload(user, {
      targetUserId: studentId
    })
  )
}

export async function getLeaderboard(user, params = {}) {
  return requestAction('getLeaderboard', buildAdminPayload(user, params))
}

export async function getSectionSummary(user, params = {}) {
  return requestAction('getSectionSummary', buildAdminPayload(user, params))
}

export async function getStudentResponses(user, studentId) {
  return requestAction(
    'getStudentResponses',
    buildAdminPayload(user, {
      targetUserId: studentId
    })
  )
}

export async function generateStudentReportData(user, studentId) {
  return requestAction(
    'generateStudentReportData',
    buildAdminPayload(user, {
      targetUserId: studentId
    })
  )
}

export async function getPassedStudents(user, params = {}) {
  return requestAction('getPassedStudents', buildAdminPayload(user, params))
}

export async function getCertificateData(user, studentId) {
  return requestAction(
    'getCertificateData',
    buildAdminPayload(user, {
      targetUserId: studentId
    })
  )
}
