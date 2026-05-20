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

// Deduplication function: keeps only the most recent record for each userId
function deduplicateByUserId(students = []) {
  const seen = new Map()

  for (const student of students) {
    const userId = student.userId || student.id || ''

    if (!userId) continue

    const existing = seen.get(userId)

    if (!existing) {
      seen.set(userId, student)
    } else {
      const existingTime = new Date(existing.lastUpdated || 0).getTime()
      const newTime = new Date(student.lastUpdated || 0).getTime()
      if (newTime > existingTime) {
        seen.set(userId, student)
      }
    }
  }

  return Array.from(seen.values())
}

export function printAdminPage() {
  window.print()
}

export function buildClassProgressRows(students = []) {
  // Step 1: Deduplicate by userId (one row per student max)
  const deduped = deduplicateByUserId(students || [])

  // Step 2: Map to EXACT 7 required columns and sort A-Z
  const rows = deduped
    .map((student) => ({
      studentName: student.fullName || student.studentName || '',
      section: student.section || '',
      grade: student.grade || '',
      currentQuest: student.currentQuest || 'quest-1',
      score: Number(student.totalScore || student.score || 0),
      lastUpdated: formatTimestamp(student.lastUpdated),
      createdAt: formatTimestamp(student.createdAt)
    }))
    // Step 3: Sort alphabetically by student name (A-Z)
    .sort((a, b) => (a.studentName || '').localeCompare(b.studentName || ''))

  return rows
}

export function exportClassProgressReportToExcel(students = [], fileName = 'student_progress_export') {
  const rows = buildClassProgressRows(students)

  // Define exactly 7 columns in the required order
  const columns = [
    { key: 'studentName', label: 'Student Name' },
    { key: 'section', label: 'Section' },
    { key: 'grade', label: 'Grade' },
    { key: 'currentQuest', label: 'Current Quest' },
    { key: 'score', label: 'Score' },
    { key: 'lastUpdated', label: 'Last Update' },
    { key: 'createdAt', label: 'Created At' }
  ]

  downloadCsv(columns, rows, fileName)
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

// QUEST-LEVEL EXPORT FUNCTIONS
// These functions export one row per quest completion, not per student

// Quest configuration mapping (questId to fields and title)
const QUEST_CONFIG_EXPORT = {
  'quest-1': {
    title: 'THE GATE OF CURIOSITY',
    scoreField: 'quest1Score'
  },
  'quest-2': {
    title: 'THE MARKETPLACE CHALLENGE',
    scoreField: 'quest2Score'
  },
  'quest-3': {
    title: 'Discussion Quest',
    scoreField: ''
  },
  'quest-4': {
    title: 'THE SCHOOL OF TRUTH',
    scoreField: 'quest4Score'
  },
  'quest-5': {
    title: 'THE ROYAL TRIAL',
    scoreField: 'quest6Score'
  },
  'quest-6': {
    title: 'ENRICHMENT: THE FINAL QUEST',
    scoreField: 'quest5Score'
  },
  'end-quest': {
    title: 'END QUEST',
    scoreField: ''
  }
}

// Deduplication function for quest-level data
// Keeps only the most recent record for each unique (userId + questId) combination
export function deduplicateByUserAndQuest(records = []) {
  const seen = new Map()

  for (const record of records) {
    const userId = record.userId || record.id || ''
    const questId = record.questId || record.currentQuest || ''

    if (!userId || !questId) continue

    const uniqueKey = `${userId}::${questId}`
    const existing = seen.get(uniqueKey)

    if (!existing) {
      seen.set(uniqueKey, record)
    } else {
      const existingTime = new Date(existing.lastUpdated || existing.updatedAt || 0).getTime()
      const newTime = new Date(record.lastUpdated || record.updatedAt || 0).getTime()
      if (newTime > existingTime) {
        seen.set(uniqueKey, record)
      }
    }
  }

  return Array.from(seen.values())
}

// Build export rows for quest-level progress
// Input: Array of records with userId, studentName, section, grade, questId, questTitle, score, lastUpdated, createdAt
// Output: Array of row objects ready for export with exact 7 columns
export function buildQuestProgressExportRows(records = []) {
  // Quest sequence for sorting
  const QUEST_SEQUENCE = ['quest-1', 'quest-2', 'quest-3', 'quest-4', 'quest-5', 'quest-6', 'end-quest']
  const questOrderMap = Object.fromEntries(QUEST_SEQUENCE.map((q, i) => [q, i]))

  // Step 1: Deduplicate by userId + questId
  const deduped = deduplicateByUserAndQuest(records || [])

  // Step 2: Map to exact 7 required columns
  const rows = deduped
    .map((record) => ({
      studentName: record.studentName || record.fullName || '',
      section: record.section || '',
      grade: record.grade || '',
      quest: record.questTitle || QUEST_CONFIG_EXPORT[record.questId]?.title || record.questId || '',
      score: record.score !== undefined && record.score !== '' ? Number(record.score || 0) : '',
      lastUpdated: formatTimestamp(record.lastUpdated || record.updatedAt),
      createdAt: formatTimestamp(record.createdAt),
      _questId: record.questId
    }))
    // Step 3: Sort by student name (A-Z), then by quest order
    .sort((a, b) => {
      const nameCompare = (a.studentName || '').localeCompare(b.studentName || '')
      if (nameCompare !== 0) return nameCompare
      return questOrderMap[a._questId] - questOrderMap[b._questId]
    })
    // Step 4: Remove the temporary _questId field
    .map((row) => {
      const { _questId, ...cleanRow } = row
      return cleanRow
    })

  return rows
}

// Download helper for Excel files using SheetJS
function downloadExcel(columns, rows, fileName = 'student-progress') {
  // Dynamically import xlsx
  import('xlsx').then((XLSX) => {
    // Create worksheet data
    const wsData = [
      columns.map((col) => col.label),
      ...rows.map((row) => columns.map((col) => row[col.key] || ''))
    ]

    // Create workbook and worksheet
    const ws = XLSX.utils.aoa_to_sheet(wsData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Student Progress')

    // Set column widths for better readability
    ws['!cols'] = [
      { wch: 20 }, // Student Name
      { wch: 15 }, // Section
      { wch: 10 }, // Grade
      { wch: 30 }, // Quest
      { wch: 10 }, // Score
      { wch: 20 }, // Last Update
      { wch: 20 } // Created At
    ]

    // Download the file
    XLSX.writeFile(wb, `${sanitizeFileName(fileName)}.xlsx`)
  }).catch((error) => {
    console.error('Failed to load xlsx library:', error)
    // Fallback to CSV if xlsx is not available
    console.warn('Falling back to CSV export')
    downloadCsv(columns, rows, fileName)
  })
}

// Export quest progress report as Excel file
// This is the main function called from the admin interface
export function exportQuestProgressReportToExcel(records = [], fileName = 'student_progress_export') {
  // Build rows with deduplication
  const rows = buildQuestProgressExportRows(records)

  // Define exactly 7 columns in the required order
  const columns = [
    { key: 'studentName', label: 'Student Name' },
    { key: 'section', label: 'Section' },
    { key: 'grade', label: 'Grade' },
    { key: 'quest', label: 'Quest' },
    { key: 'score', label: 'Score' },
    { key: 'lastUpdated', label: 'Last Update' },
    { key: 'createdAt', label: 'Created At' }
  ]

  downloadExcel(columns, rows, fileName)
}
