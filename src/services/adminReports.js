const QUEST_SCORE_FIELDS = {
  'quest-1': 'quest1Score',
  'quest-2': 'quest2Score',
  'quest-4': 'quest4Score',
  'quest-5': 'quest6Score',
  'quest-6': 'quest5Score'
}

function sanitizeFileName(value = 'admin-export') {
  return String(value || 'admin-export')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'admin-export'
}

function formatTimestamp(value) {
  if (!value) {
    return ''
  }

  const timestamp = new Date(value)

  return Number.isNaN(timestamp.getTime()) ? String(value) : timestamp.toLocaleString()
}

function escapeCsvCell(value) {
  const normalizedValue =
    value === undefined || value === null
      ? ''
      : Array.isArray(value)
        ? value.join('; ')
        : String(value)

  if (/[",\r\n]/.test(normalizedValue)) {
    return `"${normalizedValue.replace(/"/g, '""')}"`
  }

  return normalizedValue
}

function downloadCsv(columns, rows, fileName = 'admin-export') {
  const headerRow = columns.map((column) => escapeCsvCell(column.label)).join(',')
  const bodyRows = rows.map((row) =>
    columns
      .map((column) => escapeCsvCell(row[column.key]))
      .join(',')
  )
  const fileContent = `\uFEFF${[headerRow, ...bodyRows].join('\r\n')}`
  const blob = new Blob([fileContent], {
    type: 'text/csv;charset=utf-8'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `${sanitizeFileName(fileName)}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function buildQuestResponseSummary(detail = {}) {
  const questStatuses = Array.isArray(detail?.student?.questStatuses) ? detail.student.questStatuses : []
  const questTitleIndex = questStatuses.reduce((result, item) => {
    result[String(item.title || '').trim().toLowerCase()] = item.questId
    return result
  }, {})

  return (Array.isArray(detail?.responses) ? detail.responses : []).reduce((result, response) => {
    const rawQuestName = String(response.questName || '').trim()
    const normalizedKey = questTitleIndex[rawQuestName.toLowerCase()] || rawQuestName

    if (!result[normalizedKey]) {
      result[normalizedKey] = {
        responseCount: 0,
        submittedAt: ''
      }
    }

    result[normalizedKey].responseCount += 1

    if (
      String(response.submittedAt || '').localeCompare(String(result[normalizedKey].submittedAt || '')) > 0
    ) {
      result[normalizedKey].submittedAt = response.submittedAt || ''
    }

    return result
  }, {})
}

export function printAdminPage() {
  window.print()
}

export function buildClassProgressRows(students = []) {
  return students.map((student) => ({
    studentName: student.fullName || '',
    username: student.username || '',
    email: student.email || '',
    studentId: student.userId || student.id || '',
    section: student.section || '',
    accountStatus: student.accountStatus || '',
    currentQuest: student.currentQuestLabel || student.currentQuest || '',
    overallStatus: student.overallStatus || '',
    completedQuests: Number(student.completedQuestCount || 0),
    missingQuests: Array.isArray(student.missingQuests) ? student.missingQuests.join('; ') : '',
    responseCount: Number(student.responseCount || 0),
    totalScore: Number(student.totalScore || 0),
    passed: student.passed ? 'Yes' : 'No',
    lastUpdated: formatTimestamp(student.lastUpdated),
    createdAt: formatTimestamp(student.createdAt)
  }))
}

export function exportClassProgressReportToExcel(students = [], fileName = 'class-report') {
  downloadCsv(
    [
      { key: 'studentName', label: 'Student Name' },
      { key: 'username', label: 'Username' },
      { key: 'email', label: 'Email' },
      { key: 'studentId', label: 'Student ID' },
      { key: 'section', label: 'Section' },
      { key: 'accountStatus', label: 'Account Status' },
      { key: 'currentQuest', label: 'Current Quest' },
      { key: 'overallStatus', label: 'Journey Status' },
      { key: 'completedQuests', label: 'Completed Quests' },
      { key: 'missingQuests', label: 'Missing Quests' },
      { key: 'responseCount', label: 'Saved Responses' },
      { key: 'totalScore', label: 'Total Score' },
      { key: 'passed', label: 'Passed' },
      { key: 'lastUpdated', label: 'Last Updated' },
      { key: 'createdAt', label: 'Created At' }
    ],
    buildClassProgressRows(students),
    fileName
  )
}

export function buildActivityLogRows(logs = []) {
  return logs.map((log) => ({
    timestamp: formatTimestamp(log.createdAt),
    studentName: log.fullName || '',
    username: log.username || '',
    email: log.email || '',
    section: log.section || '',
    action: log.action || '',
    target: log.target || '',
    details: log.details || ''
  }))
}

export function exportActivityLogsToExcel(logs = [], fileName = 'activity-logs') {
  downloadCsv(
    [
      { key: 'timestamp', label: 'Timestamp' },
      { key: 'studentName', label: 'Student Name' },
      { key: 'username', label: 'Username' },
      { key: 'email', label: 'Email' },
      { key: 'section', label: 'Section' },
      { key: 'action', label: 'Action' },
      { key: 'target', label: 'Target' },
      { key: 'details', label: 'Details' }
    ],
    buildActivityLogRows(logs),
    fileName
  )
}

export function buildStudentPerformanceRows(detail = {}) {
  const student = detail?.student || {}
  const summary = detail?.summary || {}
  const progress = detail?.progress || {}
  const scores = detail?.scores || {}
  const responseSummary = buildQuestResponseSummary(detail)
  const questStatuses = Array.isArray(student.questStatuses) ? student.questStatuses : []
  const baseRow = {
    studentName: student.fullName || '',
    username: student.username || '',
    email: student.email || '',
    studentId: student.userId || student.id || '',
    section: student.section || '',
    accountStatus: student.accountStatus || '',
    overallStatus: progress.overallStatus || '',
    currentQuest: progress.currentQuestLabel || progress.currentQuest || '',
    passResult: summary.passFailResult || '',
    totalScore: Number(scores.totalScore || 0),
    lastUpdated: formatTimestamp(progress.lastUpdated || scores.lastUpdated || student.updatedAt),
    createdAt: formatTimestamp(student.createdAt)
  }

  if (!questStatuses.length) {
    return [
      {
        ...baseRow,
        questId: '',
        questTitle: '',
        questStatus: '',
        questScore: '',
        responseCount: 0,
        submittedAt: ''
      }
    ]
  }

  return questStatuses.map((questStatus) => {
    const questScoreField = QUEST_SCORE_FIELDS[questStatus.questId]
    const responseMeta = responseSummary[questStatus.questId] || responseSummary[questStatus.title] || null
    const hasRecordedScore =
      Boolean(questScoreField) &&
      (Number(scores[questScoreField] || 0) > 0 ||
        questStatus.status === 'Completed' ||
        Boolean(responseMeta?.responseCount))

    return {
      ...baseRow,
      questId: questStatus.questId,
      questTitle: questStatus.title,
      questStatus: questStatus.status || '',
      questScore: hasRecordedScore ? Number(scores[questScoreField] || 0) : '',
      responseCount: responseMeta ? responseMeta.responseCount : 0,
      submittedAt: formatTimestamp(responseMeta?.submittedAt)
    }
  })
}

export function exportStudentPerformanceReportToExcel(detail = {}, fileName = 'student-report') {
  downloadCsv(
    [
      { key: 'studentName', label: 'Student Name' },
      { key: 'username', label: 'Username' },
      { key: 'email', label: 'Email' },
      { key: 'studentId', label: 'Student ID' },
      { key: 'section', label: 'Section' },
      { key: 'accountStatus', label: 'Account Status' },
      { key: 'overallStatus', label: 'Overall Status' },
      { key: 'currentQuest', label: 'Current Quest' },
      { key: 'passResult', label: 'Pass Result' },
      { key: 'totalScore', label: 'Total Score' },
      { key: 'questId', label: 'Quest ID' },
      { key: 'questTitle', label: 'Quest Title' },
      { key: 'questStatus', label: 'Quest Status' },
      { key: 'questScore', label: 'Quest Score' },
      { key: 'responseCount', label: 'Response Count' },
      { key: 'submittedAt', label: 'Latest Submission' },
      { key: 'lastUpdated', label: 'Last Updated' },
      { key: 'createdAt', label: 'Created At' }
    ],
    buildStudentPerformanceRows(detail),
    fileName
  )
}

export function buildSubmissionRecordRows(records = []) {
  return records.map((record) => ({
    studentName: record.studentName || '',
    username: record.studentUsername || '',
    email: record.studentEmail || '',
    studentId: record.studentId || '',
    section: record.section || '',
    accountStatus: record.accountStatus || '',
    questId: record.questId || '',
    questTitle: record.questTitle || '',
    submissionStatus: record.submissionStatus || '',
    completionState: record.completionState || '',
    score: record.score === '' ? '' : Number(record.score || 0),
    passed: record.passed || '',
    responseCount: Number(record.responseCount || 0),
    submittedAt: formatTimestamp(record.submittedAt),
    lastUpdated: formatTimestamp(record.lastUpdated),
    attempts: record.attempts || ''
  }))
}

export function exportStudentSubmissionRecordsToExcel(records = [], fileName = 'student-submissions') {
  downloadCsv(
    [
      { key: 'studentName', label: 'Student Name' },
      { key: 'username', label: 'Username' },
      { key: 'email', label: 'Email' },
      { key: 'studentId', label: 'Student ID' },
      { key: 'section', label: 'Section' },
      { key: 'accountStatus', label: 'Account Status' },
      { key: 'questId', label: 'Quest ID' },
      { key: 'questTitle', label: 'Quest' },
      { key: 'submissionStatus', label: 'Submission Status' },
      { key: 'completionState', label: 'Completion State' },
      { key: 'score', label: 'Score' },
      { key: 'passed', label: 'Passed' },
      { key: 'responseCount', label: 'Response Count' },
      { key: 'submittedAt', label: 'Submission Date/Time' },
      { key: 'lastUpdated', label: 'Last Updated' },
      { key: 'attempts', label: 'Attempts' }
    ],
    buildSubmissionRecordRows(records),
    fileName
  )
}
