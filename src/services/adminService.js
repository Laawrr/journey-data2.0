import {
  createStudent as createStudentApi,
  deleteStudent as deleteStudentApi,
  generateStudentReportData as generateStudentReportDataApi,
  getAdminSummary as getAdminSummaryApi,
  getAllStudents as getAllStudentsApi,
  getCertificateData as getCertificateDataApi,
  getLeaderboard as getLeaderboardApi,
  getPassedStudents as getPassedStudentsApi,
  getSectionSummary as getSectionSummaryApi,
  getStudentDetails as getStudentDetailsApi,
  getStudentResponses as getStudentResponsesApi,
  setStudentAccountStatus as setStudentAccountStatusApi,
  updateStudent as updateStudentApi
} from '@/services/api/adminApi'
import { isBackendConfigured } from '@/services/api/client'
import { DEMO_ADMIN_DATA } from '@/services/adminDemoData'
import {
  createLocalStudent,
  deleteLocalStudent,
  getLocalUsers,
  setLocalStudentStatus,
  updateLocalStudent
} from '@/services/localDb'
import { hashPassword } from '@/services/security'
import { getJson, removeValue, setJson, storageKeys } from '@/services/storage'
import { getQuestById, QUESTS } from '@/services/questCatalog'
import { normalizeRole } from '@/services/roles'

const QUEST_STATUS_FIELDS = {
  'quest-1': 'quest1Status',
  'quest-2': 'quest2Status',
  'quest-3': 'quest3Status',
  'quest-4': 'quest4Status',
  'quest-5': 'quest5Status',
  'quest-6': 'quest6Status',
  'end-quest': 'endQuestStatus'
}

const GRADED_QUEST_FIELDS = {
  'quest-1': 'quest1Score',
  'quest-2': 'quest2Score',
  'quest-4': 'quest4Score',
  'quest-5': 'quest5Score',
  'quest-6': 'quest6Score'
}

function isOnline() {
  return typeof navigator === 'undefined' ? true : navigator.onLine
}

function readAdminCache(scope, qualifier = 'global') {
  return getJson(storageKeys.adminCache(scope, qualifier), null)
}

function writeAdminCache(scope, qualifier, data) {
  const payload = {
    cachedAt: new Date().toISOString(),
    data
  }

  setJson(storageKeys.adminCache(scope, qualifier), payload)
  return payload
}

function buildResourceResult(data, sourceMode, options = {}) {
  return {
    data,
    meta: {
      sourceMode,
      isStale: Boolean(options.isStale),
      cachedAt: options.cachedAt || new Date().toISOString(),
      warning: options.warning || '',
      isDemoData: sourceMode === 'demo-data'
    }
  }
}

async function loadAdminResource({ scope, qualifier = 'global', remoteLoader, localLoader }) {
  const cache = readAdminCache(scope, qualifier)

  if (isOnline() && isBackendConfigured()) {
    try {
      const remoteData = await remoteLoader()
      const cached = writeAdminCache(scope, qualifier, remoteData)

      return buildResourceResult(remoteData, 'google-sheets', {
        cachedAt: cached.cachedAt
      })
    } catch (error) {
      if (cache?.data) {
        return buildResourceResult(cache.data, 'cached-google-sheets', {
          isStale: true,
          cachedAt: cache.cachedAt,
          warning: error.message || 'Showing cached admin data.'
        })
      }

      const localResult = localLoader()
      return buildResourceResult(localResult.data, localResult.sourceMode, {
        isStale: localResult.sourceMode !== 'demo-data',
        warning: error.message || ''
      })
    }
  }

  const localResult = localLoader()
  const cached = writeAdminCache(scope, qualifier, localResult.data)

  return buildResourceResult(localResult.data, localResult.sourceMode, {
    isStale: !isOnline() && localResult.sourceMode !== 'demo-data',
    cachedAt: cached.cachedAt
  })
}

function buildEmptyAppState() {
  const quests = QUESTS.reduce((result, quest) => {
    result[quest.id] = {
      started: false,
      completed: false,
      passed: false,
      attempts: 0,
      answer: '',
      startedAt: '',
      completedAt: ''
    }
    return result
  }, {})

  return {
    quests,
    overallStatus: 'NOT_STARTED',
    completedAt: '',
    lastUpdatedAt: '',
    scores: {
      quest1Score: 0,
      quest2Score: 0,
      quest4Score: 0,
      quest5Score: 0,
      quest6Score: 0,
      totalScore: 0,
      passed: false,
      lastUpdated: ''
    },
    finalResult: {
      status: 'NOT_PASSED',
      awardedAt: '',
      summary: {}
    }
  }
}

function buildQuestionResponses(quest, savedAnswer, submittedAt) {
  if (!quest || !savedAnswer) {
    return []
  }

  if (quest.id === 'quest-3') {
    return [
      {
        questId: quest.id,
        questName: quest.title,
        question: 'Discussion completion',
        answer: 'Discussion quest completed.',
        submittedAt
      }
    ]
  }

  if (quest.id === 'end-quest') {
    return [
      {
        questId: quest.id,
        questName: quest.title,
        question: 'Final status',
        answer: savedAnswer.finalStatus || 'PASSED',
        submittedAt
      }
    ]
  }

  if (typeof savedAnswer !== 'object' || Array.isArray(savedAnswer)) {
    return [
      {
        questId: quest.id,
        questName: quest.title,
        question: quest.task?.prompt || quest.title,
        answer: String(savedAnswer),
        submittedAt
      }
    ]
  }

  return (quest.task?.fields || [])
    .map((field) => ({
      questId: quest.id,
      questName: quest.title,
      question: field.label,
      answer: String(savedAnswer[field.key] || '').trim(),
      submittedAt
    }))
    .filter((item) => item.answer)
}

function normalizeStoredResponses(responseRows = []) {
  return responseRows.map((row) => {
    const rawQuestion = String(row.question || '')
    const splitIndex = rawQuestion.indexOf('::')

    return {
      userId: row.userId || '',
      questName: row.questName || '',
      question:
        splitIndex === -1 ? rawQuestion : rawQuestion.slice(splitIndex + 2) || rawQuestion,
      answer: String(row.answer || ''),
      submittedAt: row.submittedAt || ''
    }
  })
}

function buildResponsesFromAppState(appState) {
  return QUESTS.flatMap((quest) => {
    const questRecord = appState?.quests?.[quest.id]

    if (!questRecord?.answer) {
      return []
    }

    const submittedAt =
      questRecord.completedAt || questRecord.startedAt || appState?.lastUpdatedAt || ''

    return buildQuestionResponses(quest, questRecord.answer, submittedAt)
  })
}

function toQuestStatus(appState, quest) {
  const questRecord = appState?.quests?.[quest.id]

  if (!questRecord) {
    return quest.order === 1 ? 'Unlocked' : 'Locked'
  }

  if (questRecord.completed || questRecord.passed) {
    return 'Completed'
  }

  if (questRecord.started) {
    return 'In Progress'
  }

  return quest.order === 1 ? 'Unlocked' : 'Locked'
}

function buildProgressRecord(appState) {
  return QUESTS.reduce(
    (result, quest) => {
      result[QUEST_STATUS_FIELDS[quest.id]] = toQuestStatus(appState, quest)
      return result
    },
    {
      overallStatus: appState?.overallStatus || 'NOT_STARTED',
      currentQuest: appState?.overallStatus === 'PASSED' ? 'summary' : findCurrentQuest(appState),
      lastUpdated: appState?.lastUpdatedAt || ''
    }
  )
}

function buildScoreRecord(appState) {
  const scores = appState?.scores || {}

  return {
    quest1Score: Number(scores.quest1Score || 0),
    quest2Score: Number(scores.quest2Score || 0),
    quest4Score: Number(scores.quest4Score || 0),
    quest5Score: Number(scores.quest5Score || 0),
    quest6Score: Number(scores.quest6Score || 0),
    totalScore: Number(scores.totalScore || 0),
    passed: Boolean(scores.passed || appState?.overallStatus === 'PASSED'),
    lastUpdated: scores.lastUpdated || appState?.lastUpdatedAt || ''
  }
}

function findCurrentQuest(appState) {
  if (!appState?.quests) {
    return 'quest-1'
  }

  const nextQuest = QUESTS.find(
    (quest) => quest.type === 'quest' && !appState.quests[quest.id]?.completed
  )

  if (nextQuest) {
    return nextQuest.id
  }

  return appState.quests['end-quest']?.completed ? 'summary' : 'end-quest'
}

function getCurrentQuestLabel(currentQuest) {
  if (currentQuest === 'summary') {
    return 'Summary'
  }

  if (!currentQuest) {
    return 'Quest 1'
  }

  return getQuestById(currentQuest)?.title || currentQuest
}

function buildStudentSnapshot(user, appState, responses = []) {
  const progress = buildProgressRecord(appState)
  const scores = buildScoreRecord(appState)
  const questStatuses = QUESTS.map((quest) => ({
    questId: quest.id,
    title: quest.title,
    status: progress[QUEST_STATUS_FIELDS[quest.id]]
  }))
  const completedQuests = questStatuses.filter((quest) => quest.status === 'Completed')
  const missingQuests = questStatuses.filter((quest) => quest.status !== 'Completed')
  const currentQuest = progress.currentQuest

  return {
    userId: user.userId || user.id || '',
    id: user.userId || user.id || '',
    fullName: user.fullName || '',
    username: user.username || '',
    email: user.email || '',
    birthday: user.birthday || '',
    section: user.section || 'Unassigned',
    accountStatus: String(user.accountStatus || 'ACTIVE').trim().toUpperCase(),
    role: normalizeRole(user.role),
    createdAt: user.createdAt || '',
    updatedAt: user.updatedAt || user.createdAt || '',
    currentQuest,
    currentQuestLabel: getCurrentQuestLabel(currentQuest),
    overallStatus: progress.overallStatus,
    totalScore: scores.totalScore,
    passed: scores.passed,
    lastUpdated: progress.lastUpdated,
    completedQuestCount: completedQuests.length,
    completedQuests: completedQuests.map((quest) => quest.title),
    missingQuests: missingQuests.map((quest) => quest.title),
    readyForCertificate:
      scores.passed && progress.endQuestStatus === 'Completed' && progress.overallStatus === 'PASSED',
    questStatuses,
    responseCount: responses.length
  }
}

function buildStudentDetail(user, appState, responses = []) {
  const progress = buildProgressRecord(appState)
  const scores = buildScoreRecord(appState)
  const normalizedResponses = normalizeStoredResponses(responses)
  const student = buildStudentSnapshot(user, appState, normalizedResponses)

  return {
    student,
    progress: {
      quest1Status: progress.quest1Status,
      quest2Status: progress.quest2Status,
      quest3Status: progress.quest3Status,
      quest4Status: progress.quest4Status,
      quest5Status: progress.quest5Status,
      quest6Status: progress.quest6Status,
      endQuestStatus: progress.endQuestStatus,
      overallStatus: progress.overallStatus,
      currentQuest: progress.currentQuest,
      currentQuestLabel: getCurrentQuestLabel(progress.currentQuest),
      lastUpdated: progress.lastUpdated
    },
    scores: {
      quest1Score: scores.quest1Score,
      quest2Score: scores.quest2Score,
      quest4Score: scores.quest4Score,
      quest5Score: scores.quest5Score,
      quest6Score: scores.quest6Score,
      totalScore: scores.totalScore,
      passed: scores.passed,
      lastUpdated: scores.lastUpdated
    },
    responses: normalizedResponses,
    summary: {
      completedQuestCount: student.completedQuestCount,
      missingQuests: student.missingQuests,
      passFailResult: student.passed ? 'PASSED' : 'NOT PASSED',
      readyForCertificate: student.readyForCertificate
    }
  }
}

function buildLocalStudentDataset() {
  const users = getLocalUsers().filter((user) => normalizeRole(user.role) === 'student')

  if (!users.length) {
    return {
      records: DEMO_ADMIN_DATA,
      sourceMode: 'demo-data'
    }
  }

  const records = users.map((user) => {
    const appState = getJson(storageKeys.progress(user.email), null) || buildEmptyAppState()
    const storedResponses = buildResponsesFromAppState(appState)

    return {
      user,
      appState,
      responses: storedResponses
    }
  })

  return {
    records,
    sourceMode: 'local-cache'
  }
}

function buildLocalStudents() {
  const dataset = buildLocalStudentDataset()

  return {
    data: dataset.records.map((record) =>
      buildStudentSnapshot(record.user, record.appState, record.responses)
    ),
    sourceMode: dataset.sourceMode
  }
}

function buildSectionSummary(students) {
  const sections = students.reduce((result, student) => {
    if (!result[student.section]) {
      result[student.section] = []
    }

    result[student.section].push(student)
    return result
  }, {})

  return Object.entries(sections)
    .map(([section, sectionStudents]) => ({
      section,
      totalStudents: sectionStudents.length,
      passedStudents: sectionStudents.filter((student) => student.passed).length,
      inProgressStudents: sectionStudents.filter((student) => student.overallStatus === 'IN_PROGRESS').length,
      averageScore:
        Math.round(
          sectionStudents.reduce((sum, student) => sum + Number(student.totalScore || 0), 0) /
            Math.max(sectionStudents.length, 1)
        ) || 0,
      certificateReady: sectionStudents.filter((student) => student.readyForCertificate).length
    }))
    .sort((left, right) => left.section.localeCompare(right.section))
}

function buildQuestOverview(students) {
  return QUESTS.map((quest) => {
    const completed = students.filter((student) =>
      student.questStatuses.some(
        (questStatus) => questStatus.questId === quest.id && questStatus.status === 'Completed'
      )
    ).length
    const inProgress = students.filter((student) =>
      student.questStatuses.some(
        (questStatus) => questStatus.questId === quest.id && questStatus.status === 'In Progress'
      )
    ).length

    return {
      questId: quest.id,
      questTitle: quest.title,
      completed,
      inProgress
    }
  })
}

function buildRecentActivity(students) {
  return [...students]
    .sort((left, right) => String(right.lastUpdated || '').localeCompare(String(left.lastUpdated || '')))
    .slice(0, 8)
    .map((student) => ({
      studentId: student.userId,
      fullName: student.fullName,
      section: student.section,
      action: student.passed ? 'Finished the learning quest' : `Working on ${student.currentQuestLabel}`,
      target: student.currentQuestLabel,
      createdAt: student.lastUpdated
    }))
}

function buildAdminSummary(students) {
  const questOverview = buildQuestOverview(students)
  const sortedByCompletion = [...questOverview].sort((left, right) => right.completed - left.completed)

  return {
    totalStudents: students.length,
    activeStudents: students.filter((student) => student.accountStatus !== 'BANNED').length,
    bannedStudents: students.filter((student) => student.accountStatus === 'BANNED').length,
    passedStudents: students.filter((student) => student.passed).length,
    inProgressStudents: students.filter((student) => student.overallStatus === 'IN_PROGRESS').length,
    averageTotalScore:
      Math.round(
        students.reduce((sum, student) => sum + Number(student.totalScore || 0), 0) /
          Math.max(students.length, 1)
      ) || 0,
    mostCompletedQuest: sortedByCompletion[0] || null,
    leastCompletedQuest: sortedByCompletion[sortedByCompletion.length - 1] || null,
    endQuestCompletedStudents: students.filter((student) =>
      student.questStatuses.some(
        (questStatus) => questStatus.questId === 'end-quest' && questStatus.status === 'Completed'
      )
    ).length,
    questOverview,
    recentActivity: buildRecentActivity(students),
    sectionSummary: buildSectionSummary(students)
  }
}

function applyStudentFilters(students, filters = {}) {
  const search = String(filters.search || '').trim().toLowerCase()
  const section = String(filters.section || '').trim().toLowerCase()
  const accountStatus = String(filters.accountStatus || '').trim().toLowerCase()
  const status = String(filters.status || '').trim().toLowerCase()
  const passed = String(filters.passed || '').trim().toLowerCase()
  const currentQuest = String(filters.currentQuest || '').trim().toLowerCase()

  return students.filter((student) => {
    if (
      search &&
      ![student.fullName, student.username, student.email, student.section]
        .join(' ')
        .toLowerCase()
        .includes(search)
    ) {
      return false
    }

    if (section && String(student.section || '').trim().toLowerCase() !== section) {
      return false
    }

    if (accountStatus && String(student.accountStatus || '').trim().toLowerCase() !== accountStatus) {
      return false
    }

    if (status && String(student.overallStatus || '').trim().toLowerCase() !== status) {
      return false
    }

    if (passed === 'yes' && !student.passed) {
      return false
    }

    if (passed === 'no' && student.passed) {
      return false
    }

    if (currentQuest && String(student.currentQuest || '').trim().toLowerCase() !== currentQuest) {
      return false
    }

    return true
  })
}

function sortStudents(students, sortBy = 'name', sortDirection = 'asc') {
  const modifier = sortDirection === 'desc' ? -1 : 1

  return [...students].sort((left, right) => {
    switch (sortBy) {
      case 'section':
        return left.section.localeCompare(right.section) * modifier
      case 'score':
        return (Number(left.totalScore || 0) - Number(right.totalScore || 0)) * modifier
      case 'updated':
        return String(left.lastUpdated || '').localeCompare(String(right.lastUpdated || '')) * modifier
      case 'status':
        return String(left.overallStatus || '').localeCompare(String(right.overallStatus || '')) * modifier
      default:
        return left.fullName.localeCompare(right.fullName) * modifier
    }
  })
}

function buildLeaderboard(students, params = {}) {
  const section = String(params.section || '').trim().toLowerCase()
  const top = String(params.top || 'all').trim().toLowerCase()
  const passedOnly = Boolean(params.passedOnly)

  let entries = [...students]

  if (section) {
    entries = entries.filter((student) => String(student.section || '').trim().toLowerCase() === section)
  }

  if (passedOnly) {
    entries = entries.filter((student) => student.passed)
  }

  entries = entries.sort((left, right) => {
    if (Boolean(right.passed) !== Boolean(left.passed)) {
      return Number(Boolean(right.passed)) - Number(Boolean(left.passed))
    }

    if (Number(right.totalScore || 0) !== Number(left.totalScore || 0)) {
      return Number(right.totalScore || 0) - Number(left.totalScore || 0)
    }

    if (right.completedQuestCount !== left.completedQuestCount) {
      return right.completedQuestCount - left.completedQuestCount
    }

    return String(right.lastUpdated || '').localeCompare(String(left.lastUpdated || ''))
  })

  if (top === '10') {
    entries = entries.slice(0, 10)
  } else if (top === '20') {
    entries = entries.slice(0, 20)
  }

  return entries.map((student, index) => ({
    rank: index + 1,
    ...student
  }))
}

function buildCertificateDataFromDetail(detail) {
  const completedOn = detail.student.lastUpdated || detail.student.createdAt || new Date().toISOString()

  return {
    studentName: detail.student.fullName,
    section: detail.student.section,
    title: 'Certificate of Completion',
    achievementTitle: 'The Journey of the Center of Data',
    subtitle: 'Drawing Conclusions Using Measures of Central Tendency',
    completionStatement:
      'has successfully completed the learning quest and has demonstrated understanding of the measures of central tendency of ungrouped data.',
    completedOn,
    totalScore: detail.scores.totalScore,
    ready: detail.student.readyForCertificate,
    teacherName: 'Teacher Name',
    schoolName: 'School / Class Name',
    footer: 'Generated by Kingdom of Numeria Learning Quest'
  }
}

export async function getAdminSummaryData(user) {
  return loadAdminResource({
    scope: 'summary',
    qualifier: user.userId || user.email || 'summary',
    remoteLoader: async () => {
      const response = await getAdminSummaryApi(user)
      return response.summary
    },
    localLoader: () => {
      const localStudents = buildLocalStudents()
      return {
        data: buildAdminSummary(localStudents.data),
        sourceMode: localStudents.sourceMode
      }
    }
  })
}

export async function getAllStudentsData(user, filters = {}) {
  const resource = await loadAdminResource({
    scope: 'students',
    qualifier: user.userId || user.email || 'students',
    remoteLoader: async () => {
      const response = await getAllStudentsApi(user, filters)
      return response.students || []
    },
    localLoader: buildLocalStudents
  })

  const sorted = sortStudents(
    applyStudentFilters(resource.data, filters),
    filters.sortBy || 'name',
    filters.sortDirection || 'asc'
  )

  return {
    ...resource,
    data: sorted
  }
}

export async function getStudentDetailData(user, studentId) {
  return loadAdminResource({
    scope: 'student-detail',
    qualifier: studentId,
    remoteLoader: async () => {
      const response = await getStudentDetailsApi(user, studentId)
      return response.detail
    },
    localLoader: () => {
      const dataset = buildLocalStudentDataset()
      const record = dataset.records.find(
        (item) => String(item.user.userId || item.user.id || '') === String(studentId)
      )

      if (!record) {
        throw new Error('Student record not found.')
      }

      return {
        data: buildStudentDetail(record.user, record.appState, record.responses),
        sourceMode: dataset.sourceMode
      }
    }
  })
}

export async function getLeaderboardData(user, params = {}) {
  const resource = await loadAdminResource({
    scope: 'leaderboard',
    qualifier: user.userId || user.email || 'leaderboard',
    remoteLoader: async () => {
      const response = await getLeaderboardApi(user, params)
      return response.leaderboard || []
    },
    localLoader: () => {
      const localStudents = buildLocalStudents()
      return {
        data: buildLeaderboard(localStudents.data, params),
        sourceMode: localStudents.sourceMode
      }
    }
  })

  return resource
}

export async function getSectionSummaryData(user) {
  return loadAdminResource({
    scope: 'section-summary',
    qualifier: user.userId || user.email || 'sections',
    remoteLoader: async () => {
      const response = await getSectionSummaryApi(user)
      return response.sections || []
    },
    localLoader: () => {
      const localStudents = buildLocalStudents()
      return {
        data: buildSectionSummary(localStudents.data),
        sourceMode: localStudents.sourceMode
      }
    }
  })
}

export async function getStudentResponsesData(user, studentId) {
  return loadAdminResource({
    scope: 'student-responses',
    qualifier: studentId,
    remoteLoader: async () => {
      const response = await getStudentResponsesApi(user, studentId)
      return response.responses || []
    },
    localLoader: () => {
      const detailResult = buildLocalStudentDataset()
      const record = detailResult.records.find(
        (item) => String(item.user.userId || item.user.id || '') === String(studentId)
      )

      return {
        data: normalizeStoredResponses(record?.responses || []),
        sourceMode: detailResult.sourceMode
      }
    }
  })
}

export async function getPassedStudentsData(user) {
  const resource = await loadAdminResource({
    scope: 'passed-students',
    qualifier: user.userId || user.email || 'passed',
    remoteLoader: async () => {
      const response = await getPassedStudentsApi(user)
      return response.students || []
    },
    localLoader: () => {
      const localStudents = buildLocalStudents()
      return {
        data: localStudents.data.filter((student) => student.passed),
        sourceMode: localStudents.sourceMode
      }
    }
  })

  return resource
}

export async function getCertificateDataForStudent(user, studentId) {
  return loadAdminResource({
    scope: 'certificate',
    qualifier: studentId,
    remoteLoader: async () => {
      const response = await getCertificateDataApi(user, studentId)
      return response.certificate
    },
    localLoader: () => {
      const dataset = buildLocalStudentDataset()
      const record = dataset.records.find(
        (item) => String(item.user.userId || item.user.id || '') === String(studentId)
      )

      if (!record) {
        throw new Error('Student record not found.')
      }

      const detail = buildStudentDetail(record.user, record.appState, record.responses)

      return {
        data: buildCertificateDataFromDetail(detail),
        sourceMode: dataset.sourceMode
      }
    }
  })
}

export async function getStudentReportData(user, studentId) {
  return loadAdminResource({
    scope: 'student-report',
    qualifier: studentId,
    remoteLoader: async () => {
      const response = await generateStudentReportDataApi(user, studentId)
      return response.report
    },
    localLoader: () => {
      const dataset = buildLocalStudentDataset()
      const record = dataset.records.find(
        (item) => String(item.user.userId || item.user.id || '') === String(studentId)
      )

      if (!record) {
        throw new Error('Student record not found.')
      }

      return {
        data: buildStudentDetail(record.user, record.appState, record.responses),
        sourceMode: dataset.sourceMode
      }
    }
  })
}

const ADMIN_CACHE_SCOPES = ['summary', 'students', 'leaderboard', 'section-summary', 'passed-students']
const STUDENT_CACHE_SCOPES = ['student-detail', 'student-responses', 'certificate', 'student-report']

function invalidateAdminCaches(user, studentId = '') {
  const qualifier = user.userId || user.email || ''

  ADMIN_CACHE_SCOPES.forEach((scope) => {
    if (qualifier) {
      removeValue(storageKeys.adminCache(scope, qualifier))
    }
  })

  if (studentId) {
    STUDENT_CACHE_SCOPES.forEach((scope) => {
      removeValue(storageKeys.adminCache(scope, studentId))
    })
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

export async function createStudentRecord(user, payload = {}) {
  const studentPayload = await buildStudentMutationPayload(payload, {
    includePassword: true
  })

  let student

  if (isOnline() && isBackendConfigured()) {
    const response = await createStudentApi(user, studentPayload)
    student = response.student
  } else {
    student = createLocalStudent(studentPayload)
  }

  invalidateAdminCaches(user, student.userId || student.id || '')
  return student
}

export async function updateStudentRecord(user, studentId, payload = {}) {
  const studentPayload = await buildStudentMutationPayload(payload, {
    includePassword: Boolean(String(payload.password || '').trim())
  })

  let student

  if (isOnline() && isBackendConfigured()) {
    const response = await updateStudentApi(user, studentId, studentPayload)
    student = response.student
  } else {
    student = updateLocalStudent(studentId, studentPayload)
  }

  invalidateAdminCaches(user, studentId)
  return student
}

export async function setStudentRecordStatus(user, studentId, accountStatus) {
  let student

  if (isOnline() && isBackendConfigured()) {
    const response = await setStudentAccountStatusApi(user, studentId, accountStatus)
    student = response.student
  } else {
    student = setLocalStudentStatus(studentId, accountStatus)
  }

  invalidateAdminCaches(user, studentId)
  return student
}

export async function deleteStudentRecord(user, studentId) {
  let student

  if (isOnline() && isBackendConfigured()) {
    const response = await deleteStudentApi(user, studentId)
    student = response.student
  } else {
    student = deleteLocalStudent(studentId)
  }

  invalidateAdminCaches(user, studentId)
  return student
}
