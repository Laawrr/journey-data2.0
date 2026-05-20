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

export async function getAdminActivityLogs(user, params = {}) {
  return requestAction('getAdminActivityLogs', buildAdminPayload(user, params))
}

export async function getPassedStudents(user, params = {}) {
  return requestAction('getPassedStudents', buildAdminPayload(user, params))
}

export async function getStudentSubmissionRecords(user, params = {}) {
  return requestAction('getStudentSubmissionRecords', buildAdminPayload(user, params))
}

export async function getAllQuestProgress(user, params = {}) {
  return requestAction('getAllQuestProgress', buildAdminPayload(user, params))
}

export async function createStudent(user, payload = {}) {
  return requestAction('createStudent', buildAdminPayload(user, payload))
}

export async function updateStudent(user, studentId, payload = {}) {
  return requestAction(
    'updateStudent',
    buildAdminPayload(user, {
      targetUserId: studentId,
      ...payload
    })
  )
}

export async function setStudentAccountStatus(user, studentId, accountStatus) {
  return requestAction(
    'setStudentAccountStatus',
    buildAdminPayload(user, {
      targetUserId: studentId,
      accountStatus
    })
  )
}

export async function deleteStudent(user, studentId) {
  return requestAction(
    'deleteStudent',
    buildAdminPayload(user, {
      targetUserId: studentId
    })
  )
}

export async function listAdminQuestContent(user) {
  return requestAction('listAdminQuestContent', buildAdminPayload(user))
}

export async function createAdminQuestContent(user, record) {
  return requestAction('createAdminQuestContent', buildAdminPayload(user, record))
}

export async function updateAdminQuestContent(user, sheetRow, record) {
  return requestAction(
    'updateAdminQuestContent',
    buildAdminPayload(user, {
      sheetRow,
      ...record
    })
  )
}

export async function deleteAdminQuestContent(user, params) {
  return requestAction('deleteAdminQuestContent', buildAdminPayload(user, params))
}
