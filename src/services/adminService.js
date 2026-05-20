import {
  createAdminQuestContent as createAdminQuestContentApi,
  createStudent as createStudentApi,
  deleteAdminQuestContent as deleteAdminQuestContentApi,
  deleteStudent as deleteStudentApi,
  generateStudentReportData as generateStudentReportDataApi,
  getAdminActivityLogs as getAdminActivityLogsApi,
  getAdminSummary as getAdminSummaryApi,
  getAllQuestProgress as getAllQuestProgressApi,
  getAllStudents as getAllStudentsApi,
  getLeaderboard as getLeaderboardApi,
  getPassedStudents as getPassedStudentsApi,
  getSectionSummary as getSectionSummaryApi,
  getStudentDetails as getStudentDetailsApi,
  getStudentSubmissionRecords as getStudentSubmissionRecordsApi,
  getStudentResponses as getStudentResponsesApi,
  listAdminQuestContent as listAdminQuestContentApi,
  setStudentAccountStatus as setStudentAccountStatusApi,
  updateAdminQuestContent as updateAdminQuestContentApi,
  updateStudent as updateStudentApi
} from '@/services/api/adminApi'
import { isBackendConfigured } from '@/services/api/client'
import { hashPassword } from '@/services/security'

function isOnline() {
  return typeof navigator === 'undefined' ? true : navigator.onLine
}

function assertGoogleSheetsReady(actionLabel) {
  if (!isBackendConfigured()) {
    throw new Error('Google Sheets backend is not configured.')
  }

  if (!isOnline()) {
    throw new Error(`Connection lost. Unable to ${actionLabel} while offline.`)
  }
}

function buildResourceResult(data) {
  return {
    data,
    meta: {
      sourceMode: 'google-sheets',
      warning: ''
    }
  }
}

async function buildStudentMutationPayload(payload = {}, options = {}) {
  const result = {
    fullName: String(payload.fullName || '').trim(),
    username: String(payload.username || '')
      .trim()
      .toLowerCase(),
    email: String(payload.email || '')
      .trim()
      .toLowerCase(),
    birthday: String(payload.birthday || '').trim(),
    section: String(payload.section || '').trim(),
    accountStatus: String(payload.accountStatus || 'ACTIVE').trim().toUpperCase() === 'BANNED' ? 'BANNED' : 'ACTIVE'
  }

  if (options.includePassword && String(payload.password || '').trim()) {
    result.passwordHash = await hashPassword(payload.password)
  }

  return result
}

export async function getAdminSummaryData(user) {
  assertGoogleSheetsReady('load the admin summary')
  const response = await getAdminSummaryApi(user)
  return buildResourceResult(response.summary)
}

export async function getAllStudentsData(user, filters = {}) {
  assertGoogleSheetsReady('load student records')
  const response = await getAllStudentsApi(user, filters)
  return buildResourceResult(response.students || [])
}

export async function getStudentDetailData(user, studentId) {
  assertGoogleSheetsReady('load student details')
  const response = await getStudentDetailsApi(user, studentId)
  return buildResourceResult(response.detail)
}

export async function getLeaderboardData(user, params = {}) {
  assertGoogleSheetsReady('load the leaderboard')
  const response = await getLeaderboardApi(user, params)
  return buildResourceResult(response.leaderboard || [])
}

export async function getSectionSummaryData(user) {
  assertGoogleSheetsReady('load section summaries')
  const response = await getSectionSummaryApi(user)
  return buildResourceResult(response.sections || [])
}

export async function getStudentResponsesData(user, studentId) {
  assertGoogleSheetsReady('load student responses')
  const response = await getStudentResponsesApi(user, studentId)
  return buildResourceResult(response.responses || [])
}

export async function getPassedStudentsData(user) {
  assertGoogleSheetsReady('load passed students')
  const response = await getPassedStudentsApi(user)
  return buildResourceResult(response.students || [])
}

export async function getStudentReportData(user, studentId) {
  assertGoogleSheetsReady('load student reports')
  const response = await generateStudentReportDataApi(user, studentId)
  return buildResourceResult(response.report)
}

export async function getAdminActivityLogsData(user, params = {}) {
  assertGoogleSheetsReady('load activity logs')
  const response = await getAdminActivityLogsApi(user, params)
  return buildResourceResult(response.logs || [])
}

export async function getStudentSubmissionRecordsData(user, params = {}) {
  assertGoogleSheetsReady('load student submission records')
  const response = await getStudentSubmissionRecordsApi(user, params)
  return buildResourceResult(response.records || [])
}

export async function getAllQuestProgressData(user, params = {}) {
  assertGoogleSheetsReady('load all quest progress')
  const response = await getAllQuestProgressApi(user, params)
  return buildResourceResult(response.records || [])
}

export async function createStudentRecord(user, payload = {}) {
  assertGoogleSheetsReady('create a student')
  const studentPayload = await buildStudentMutationPayload(payload, {
    includePassword: true
  })
  const response = await createStudentApi(user, studentPayload)
  return response.student
}

export async function updateStudentRecord(user, studentId, payload = {}) {
  assertGoogleSheetsReady('update the student')
  const studentPayload = await buildStudentMutationPayload(payload, {
    includePassword: Boolean(String(payload.password || '').trim())
  })
  const response = await updateStudentApi(user, studentId, studentPayload)
  return response.student
}

export async function setStudentRecordStatus(user, studentId, accountStatus) {
  assertGoogleSheetsReady('change the student account status')
  const response = await setStudentAccountStatusApi(user, studentId, accountStatus)
  return response.student
}

export async function deleteStudentRecord(user, studentId) {
  assertGoogleSheetsReady('delete the student')
  const response = await deleteStudentApi(user, studentId)
  return response.student
}

export async function listAdminQuestContentData(user) {
  assertGoogleSheetsReady('load quest content rows')
  const response = await listAdminQuestContentApi(user)
  return buildResourceResult(response.items || [])
}

export async function createAdminQuestContentRecord(user, record) {
  assertGoogleSheetsReady('create a quest question')
  const response = await createAdminQuestContentApi(user, record)
  return response.item
}

export async function updateAdminQuestContentRecord(user, sheetRow, record) {
  assertGoogleSheetsReady('update the quest question')
  const response = await updateAdminQuestContentApi(user, sheetRow, record)
  return response.item
}

export async function deleteAdminQuestContentRecord(user, params) {
  assertGoogleSheetsReady('delete the quest question')
  await deleteAdminQuestContentApi(user, params)
}
