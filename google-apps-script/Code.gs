var SHEETS = {
  users: 'Users',
  progress: 'Progress',
  scores: 'Scores',
  responses: 'Responses',
  activityLogs: 'ActivityLogs',
  questContent: 'QuestContent'
}

var HEADERS = {
  users: [
    'userId',
    'fullName',
    'username',
    'email',
    'birthday',
    'password',
    'section',
    'role',
    'accountStatus',
    'createdAt',
    'updatedAt'
  ],
  progress: [
    'userId',
    'quest1Status',
    'quest2Status',
    'quest3Status',
    'quest4Status',
    'quest5Status',
    'quest6Status',
    'endQuestStatus',
    'overallStatus',
    'currentQuest',
    'lastUpdated'
  ],
  scores: [
    'userId',
    'quest1Score',
    'quest2Score',
    'quest4Score',
    'quest5Score',
    'quest6Score',
    'totalScore',
    'passed',
    'lastUpdated'
  ],
  responses: ['userId', 'questName', 'question', 'answer', 'submittedAt'],
  activityLogs: ['logId', 'userId', 'fullName', 'action', 'target', 'details', 'createdAt'],
  questContent: [
    'questId',
    'questSlug',
    'sectionName',
    'activityType',
    'questionId',
    'order',
    'questionType',
    'question',
    'promptText',
    'possibleAnswers',
    'correctAnswer',
    'explanation',
    'points',
    'required',
    'sourceNotes',
    'inputMode',
    'answerFormat'
  ]
}

var QUEST_CONFIG = {
  'quest-1': {
    title: 'THE GATE OF CURIOSITY',
    progressField: 'quest1Status',
    scoreField: 'quest1Score'
  },
  'quest-2': {
    title: 'THE MARKETPLACE CHALLENGE',
    progressField: 'quest2Status',
    scoreField: 'quest2Score'
  },
  'quest-3': {
    title: 'Discussion Quest',
    progressField: 'quest3Status',
    scoreField: ''
  },
  'quest-4': {
    title: 'THE SCHOOL OF TRUTH',
    progressField: 'quest4Status',
    scoreField: 'quest4Score'
  },
  'quest-5': {
    title: 'THE ROYAL TRIAL',
    progressField: 'quest6Status',
    scoreField: 'quest6Score'
  },
  'quest-6': {
    title: 'ENRICHMENT: THE FINAL QUEST',
    progressField: 'quest5Status',
    scoreField: 'quest5Score'
  },
  'end-quest': {
    title: 'END QUEST',
    progressField: 'endQuestStatus',
    scoreField: ''
  }
}

var QUEST_SEQUENCE = ['quest-1', 'quest-2', 'quest-3', 'quest-4', 'quest-5', 'quest-6', 'end-quest']
var STUDENT_ROLE = 'student'
var ADMIN_ROLES = {
  teacher: true,
  admin: true
}
var DEMO_TEACHER_ACCOUNT = {
  fullName: 'Professor Numeria',
  username: 'profnumeria',
  email: 'teacher@numeria.edu',
  birthday: '1985-01-01',
  password:
    '3641c3aac9354aa4b8ac3b3677d7b1a358c535aaafe160ce0821c8f89baa7f03',
  section: 'Faculty',
  role: 'teacher',
  accountStatus: 'ACTIVE'
}
var QUEST_SIX_PASS_SCORE = 100
var SHEET_SETUP_CACHE_KEY = 'journey-data-sheets-ready-v3'
var SHEET_SETUP_CACHE_TTL_SECONDS = 300
var sheetsEnsuredInExecution = false

function doGet() {
  ensureSheets()

  return jsonResponse({
    success: true,
    message: 'Journey Data 2.0 Google Apps Script backend is running.',
    supportedActions: [
      'signupUser',
      'loginUser',
      'loginAdmin',
      'getUserProgress',
      'saveQuestProgress',
      'saveQuestScore',
      'submitQuestAnswers',
      'markQuestComplete',
      'syncUserJourney',
      'getQuestContent',
      'getFinalSummary',
      'getAllStudents',
      'getStudentDetails',
      'getLeaderboard',
      'getAdminSummary',
      'getSectionSummary',
      'getStudentResponses',
      'generateStudentReportData',
      'getAdminActivityLogs',
      'getStudentSubmissionRecords',
      'getPassedStudents',
      'getAllQuestProgress',
      'createStudent',
      'ensureDemoStudent',
      'createStudentRecord',
      'updateStudent',
      'setStudentAccountStatus',
      'deleteStudent',
      'listAdminQuestContent',
      'createAdminQuestContent',
      'updateAdminQuestContent',
      'deleteAdminQuestContent'
    ],
    sheets: HEADERS
  })
}

function doPost(e) {
  try {
    ensureSheets()

    var payload = parseRequestBody(e)
    var action = String(payload.action || '').trim()

    if (!action) {
      throw new Error('Missing action.')
    }

    switch (action) {
      case 'signupUser':
        return jsonResponse(signupUser(payload))
      case 'loginUser':
        return jsonResponse(loginUser(payload))
      case 'loginAdmin':
        return jsonResponse(loginAdmin(payload))
      case 'getUserProgress':
        return jsonResponse(getUserProgress(payload))
      case 'saveQuestProgress':
        return jsonResponse(saveQuestProgress(payload))
      case 'saveQuestScore':
        return jsonResponse(saveQuestScore(payload))
      case 'submitQuestAnswers':
        return jsonResponse(submitQuestAnswers(payload))
      case 'markQuestComplete':
        return jsonResponse(markQuestComplete(payload))
      case 'syncUserJourney':
        return jsonResponse(syncUserJourney(payload))
      case 'getQuestContent':
        return jsonResponse(getQuestContent(payload))
      case 'getFinalSummary':
        return jsonResponse(getFinalSummary(payload))
      case 'getAdminSummary':
        return jsonResponse(getAdminSummary(payload))
      case 'getAllStudents':
        return jsonResponse(getAllStudents(payload))
      case 'getStudentDetails':
        return jsonResponse(getStudentDetails(payload))
      case 'getLeaderboard':
        return jsonResponse(getLeaderboard(payload))
      case 'getSectionSummary':
        return jsonResponse(getSectionSummary(payload))
      case 'getStudentResponses':
        return jsonResponse(getStudentResponses(payload))
      case 'generateStudentReportData':
        return jsonResponse(generateStudentReportData(payload))
      case 'getAdminActivityLogs':
        return jsonResponse(getAdminActivityLogs(payload))
      case 'getStudentSubmissionRecords':
        return jsonResponse(getStudentSubmissionRecords(payload))
      case 'getPassedStudents':
        return jsonResponse(getPassedStudents(payload))
      case 'getAllQuestProgress':
        return jsonResponse(getAllQuestProgress(payload))
      case 'createStudentRecord':
        return jsonResponse(createStudentRecord(payload))
      case 'ensureDemoStudent':
        return jsonResponse(ensureDemoStudent(payload))
      case 'createStudent':
        return jsonResponse(createStudent(payload))
      case 'updateStudent':
        return jsonResponse(updateStudent(payload))
      case 'setStudentAccountStatus':
        return jsonResponse(setStudentAccountStatus(payload))
      case 'deleteStudent':
        return jsonResponse(deleteStudent(payload))
      case 'listAdminQuestContent':
        return jsonResponse(listAdminQuestContent(payload))
      case 'createAdminQuestContent':
        return jsonResponse(createAdminQuestContent(payload))
      case 'updateAdminQuestContent':
        return jsonResponse(updateAdminQuestContent(payload))
      case 'deleteAdminQuestContent':
        return jsonResponse(deleteAdminQuestContent(payload))
      default:
        throw new Error('Unknown action: ' + action)
    }
  } catch (error) {
    return jsonResponse({
      success: false,
      message: error.message || 'Unexpected server error.'
    })
  }
}

function signupUser(payload) {
  return withDocumentLock(function () {
    var fullName = String(payload.fullName || '').trim()
    var username = normalizeUsername(payload.username)
    var email = normalizeEmail(payload.email)
    var birthday = String(payload.birthday || '').trim()
    var password = String(payload.password || payload.passwordHash || '').trim()
    var section = String(payload.section || '').trim()

    if (!fullName || !username || !email || !birthday || !password || !section) {
      throw new Error('Full name, username, email, birthday, section, and password are required.')
    }

    if (findUserByEmail(email)) {
      throw new Error('An account with that email already exists.')
    }

    if (findUserByUsername(username)) {
      throw new Error('That username is already taken.')
    }

    var userId = Utilities.getUuid()
    var createdAt = new Date().toISOString()
    var userRecord = {
      userId: userId,
      fullName: fullName,
      username: username,
      email: email,
      birthday: birthday,
      password: password,
      section: section,
      role: STUDENT_ROLE,
      accountStatus: 'ACTIVE',
      createdAt: createdAt,
      updatedAt: createdAt
    }

    var defaultProgress = buildDefaultProgressRow(userId)
    var defaultScores = buildDefaultScoreRow(userId)

    appendRecord(SHEETS.users, HEADERS.users, userRecord)
    upsertByField(SHEETS.progress, HEADERS.progress, 'userId', userId, defaultProgress)
    upsertByField(SHEETS.scores, HEADERS.scores, 'userId', userId, defaultScores)
    logActivity('student_signup', userId, fullName, 'Users', 'New student account created.')

    return {
      success: true,
      user: buildUserResponse(userRecord),
      progress: defaultProgress,
      scores: defaultScores,
      appState: buildAppState(defaultProgress, defaultScores, []),
      updatedAt: defaultProgress.lastUpdated
    }
  })
}

function parseBooleanFlag(value, defaultValue) {
  if (value === undefined || value === null || value === '') {
    return defaultValue
  }

  var normalizedValue = String(value).trim().toLowerCase()

  if (normalizedValue === 'true' || normalizedValue === '1' || normalizedValue === 'yes') {
    return true
  }

  if (normalizedValue === 'false' || normalizedValue === '0' || normalizedValue === 'no') {
    return false
  }

  return defaultValue
}

function loginUser(payload) {
  var identifier = String(payload.identifier || payload.username || payload.email || '').trim()
  var email = normalizeEmail(payload.email || identifier)
  var username = normalizeUsername(payload.username || identifier)
  var password = String(payload.password || payload.passwordHash || '').trim()
  var includeFinalSummary = parseBooleanFlag(payload.includeFinalSummary, true)

  if (!identifier || !password) {
    throw new Error('Username or email and password are required.')
  }

  var userRecord = identifier.indexOf('@') !== -1 ? findUserByEmail(email) : findUserByUsername(username)

  if (userRecord && String(userRecord.accountStatus || 'ACTIVE').toUpperCase() === 'BANNED') {
    throw new Error('This account has been banned by the teacher.')
  }

  if (!userRecord || String(userRecord.password || '') !== password) {
    throw new Error('Incorrect username/email or password.')
  }

  logActivity('login', userRecord.userId, userRecord.fullName, userRecord.email, 'User login successful.')

  if (normalizeRole(userRecord.role) !== STUDENT_ROLE) {
    throw new Error('Use the admin login form to access administrator tools.')
  }

  var userState = getOrCreateUserState(userRecord.userId)

  var response = {
    success: true,
    user: buildUserResponse(userRecord),
    progress: userState.progress,
    scores: userState.scores,
    appState: buildAppState(userState.progress, userState.scores, userState.responses),
    updatedAt: userState.progress.lastUpdated
  }

  if (includeFinalSummary) {
    response.finalSummary = buildFinalSummary(
      userRecord,
      userState.progress,
      userState.scores,
      userState.responses
    )
  }

  return response
}

function loginAdmin(payload) {
  var identifier = String(payload.identifier || payload.username || payload.email || '').trim()
  var email = normalizeEmail(payload.email || identifier)
  var username = normalizeUsername(payload.username || identifier)
  var password = String(payload.password || payload.passwordHash || '').trim()

  if (!identifier || !password) {
    throw new Error('Username or email and password are required.')
  }

  var userRecord = identifier.indexOf('@') !== -1 ? findUserByEmail(email) : findUserByUsername(username)

  if (userRecord && String(userRecord.accountStatus || 'ACTIVE').toUpperCase() === 'BANNED') {
    throw new Error('This admin account is not active.')
  }

  if (!userRecord || String(userRecord.password || '') !== password || !isAdminRole(userRecord.role)) {
    throw new Error('Incorrect admin username/email or password.')
  }

  var adminUser = buildUserResponse(userRecord)
  logActivity('admin_login', userRecord.userId, userRecord.fullName, userRecord.email, 'Admin login successful.')

  return {
    success: true,
    role: adminUser.role,
    name: adminUser.fullName,
    email: adminUser.email,
    user: adminUser,
    updatedAt: userRecord.updatedAt || userRecord.createdAt || new Date().toISOString()
  }
}

function getUserProgress(payload) {
  var userRecord = resolveUserRecord(payload)
  var includeResponses = parseBooleanFlag(payload.includeResponses, true)
  var includeFinalSummary = parseBooleanFlag(payload.includeFinalSummary, true)

  if (!userRecord) {
    throw new Error('User not found.')
  }

  if (normalizeRole(userRecord.role) !== STUDENT_ROLE) {
    throw new Error('Only student accounts have quest progress data.')
  }

  var userState = getOrCreateUserState(userRecord.userId)

  var response = {
    success: true,
    progress: userState.progress,
    scores: userState.scores,
    appState: buildAppState(userState.progress, userState.scores, userState.responses),
    updatedAt: userState.progress.lastUpdated
  }

  if (includeResponses) {
    response.responses = userState.responses
  }

  if (includeFinalSummary) {
    response.finalSummary = buildFinalSummary(
      userRecord,
      userState.progress,
      userState.scores,
      userState.responses
    )
  }

  return response
}

function saveQuestProgressInternal(payload) {
  var userId = String(payload.userId || '').trim()

  if (!userId) {
    throw new Error('userId is required.')
  }

  var progressRecord = sanitizeRecord(payload, HEADERS.progress)
  progressRecord.userId = userId
  progressRecord.lastUpdated = String(payload.lastUpdated || new Date().toISOString())
  upsertByField(SHEETS.progress, HEADERS.progress, 'userId', userId, progressRecord)
  logStudentActivity(userId, 'progress_saved', progressRecord.currentQuest || 'Quest Progress', 'Quest progress updated.')

  return {
    success: true,
    updatedAt: progressRecord.lastUpdated,
    progress: progressRecord
  }
}

function saveQuestProgress(payload) {
  return withDocumentLock(function () {
    return saveQuestProgressInternal(payload)
  })
}

function saveQuestScoreInternal(payload) {
  var userId = String(payload.userId || '').trim()

  if (!userId) {
    throw new Error('userId is required.')
  }

  var scoreRecord = sanitizeRecord(payload, HEADERS.scores)
  scoreRecord.userId = userId
  scoreRecord.lastUpdated = String(payload.lastUpdated || new Date().toISOString())
  upsertByField(SHEETS.scores, HEADERS.scores, 'userId', userId, scoreRecord)
  logStudentActivity(userId, 'score_saved', 'Scores', 'Quest scores updated.')

  return {
    success: true,
    updatedAt: scoreRecord.lastUpdated,
    scores: scoreRecord
  }
}

function saveQuestScore(payload) {
  return withDocumentLock(function () {
    return saveQuestScoreInternal(payload)
  })
}

function submitQuestAnswersInternal(payload) {
  var userId = String(payload.userId || '').trim()
  var questName = String(payload.questName || '').trim()
  var answers = Array.isArray(payload.answers) ? payload.answers : []
  var submittedAt = String(payload.submittedAt || new Date().toISOString())

  if (!userId || !questName) {
    throw new Error('userId and questName are required.')
  }

  replaceQuestResponses(userId, questName, answers, submittedAt)
  logStudentActivity(
    userId,
    'answers_submitted',
    questName,
    'Saved ' + answers.length + ' answer row(s).'
  )

  return {
    success: true,
    submittedAt: submittedAt,
    responseCount: answers.length
  }
}

function submitQuestAnswers(payload) {
  return withDocumentLock(function () {
    return submitQuestAnswersInternal(payload)
  })
}

function markQuestCompleteInternal(payload) {
  var userId = String(payload.userId || '').trim()
  var questId = String(payload.questId || resolveQuestId(payload.questName) || '').trim()
  var updatedAt = String(payload.lastUpdated || new Date().toISOString())

  if (!userId || !questId) {
    throw new Error('userId and questId are required.')
  }

  if (!QUEST_CONFIG[questId]) {
    throw new Error('Unknown questId: ' + questId)
  }

  var progressRecord = getOrCreateProgressRecord(userId)
  var progressField = QUEST_CONFIG[questId].progressField
  progressRecord[progressField] = 'Completed'
  progressRecord.currentQuest = String(payload.currentQuest || progressRecord.currentQuest || '')
  progressRecord.overallStatus = String(payload.overallStatus || progressRecord.overallStatus || 'IN_PROGRESS')
  progressRecord.lastUpdated = updatedAt

  if (questId === 'end-quest' || progressRecord.overallStatus === 'PASSED') {
    progressRecord.endQuestStatus = 'Completed'
    progressRecord.overallStatus = 'PASSED'
    progressRecord.currentQuest = 'summary'
  }

  upsertByField(SHEETS.progress, HEADERS.progress, 'userId', userId, progressRecord)
  logStudentActivity(userId, 'quest_completed', QUEST_CONFIG[questId].title, 'Quest marked as completed.')

  return {
    success: true,
    updatedAt: updatedAt,
    progress: progressRecord
  }
}

function markQuestComplete(payload) {
  return withDocumentLock(function () {
    return markQuestCompleteInternal(payload)
  })
}

/**
 * Quest status strength for regression checks (syncUserJourney only).
 * Completed > In Progress > Unlocked > Locked > unknown
 */
function questStatusRank(status) {
  var s = String(status || '').trim()
  if (s === 'Completed') {
    return 3
  }
  if (s === 'In Progress') {
    return 2
  }
  if (s === 'Unlocked') {
    return 1
  }
  if (s === 'Locked') {
    return 0
  }
  return 0
}

/** PASSED > IN_PROGRESS > NOT_STARTED (and unknown treated as weakest). */
function overallStatusRank(status) {
  var s = String(status || '')
    .trim()
    .toUpperCase()
  if (s === 'PASSED') {
    return 2
  }
  if (s === 'IN_PROGRESS') {
    return 1
  }
  return 0
}

function mergeQuestStatusField(existingVal, incomingVal, fieldLabel, notes) {
  var ev = String(existingVal || '').trim()
  var iv =
    incomingVal === undefined || incomingVal === null ? '' : String(incomingVal).trim()
  if (!iv) {
    return ev
  }
  var re = questStatusRank(ev)
  var ri = questStatusRank(iv)
  if (ri < re) {
    if (notes) {
      notes.push(fieldLabel + ': kept "' + ev + '" (skipped weaker "' + iv + '")')
    }
    return ev
  }
  return iv
}

function mergeOverallStatusField(existingVal, incomingVal, notes) {
  var ev = String(existingVal || '')
    .trim()
    .toUpperCase()
  var ivRaw = incomingVal === undefined || incomingVal === null ? '' : String(incomingVal).trim()
  if (!ivRaw) {
    return ev || 'NOT_STARTED'
  }
  var iv = ivRaw.toUpperCase()
  var re = overallStatusRank(ev)
  var ri = overallStatusRank(iv)
  if (ri < re) {
    if (notes) {
      notes.push('overallStatus: kept "' + ev + '" (skipped weaker "' + ivRaw + '")')
    }
    return ev
  }
  return ivRaw
}

function mergeSyncProgressRecord(userId, progressPayload, updatedAt, notes) {
  var existing = findRecordByField(SHEETS.progress, HEADERS.progress, 'userId', userId)
  if (!existing) {
    existing = buildDefaultProgressRow(userId)
  }

  var merged = {
    userId: userId,
    quest1Status: mergeQuestStatusField(existing.quest1Status, progressPayload.quest1Status, 'quest1Status', notes),
    quest2Status: mergeQuestStatusField(existing.quest2Status, progressPayload.quest2Status, 'quest2Status', notes),
    quest3Status: mergeQuestStatusField(existing.quest3Status, progressPayload.quest3Status, 'quest3Status', notes),
    quest4Status: mergeQuestStatusField(existing.quest4Status, progressPayload.quest4Status, 'quest4Status', notes),
    quest5Status: mergeQuestStatusField(existing.quest5Status, progressPayload.quest5Status, 'quest5Status', notes),
    quest6Status: mergeQuestStatusField(existing.quest6Status, progressPayload.quest6Status, 'quest6Status', notes),
    endQuestStatus: mergeQuestStatusField(
      existing.endQuestStatus,
      progressPayload.endQuestStatus,
      'endQuestStatus',
      notes
    ),
    overallStatus: mergeOverallStatusField(existing.overallStatus, progressPayload.overallStatus, notes),
    lastUpdated: updatedAt,
    currentQuest: ''
  }

  merged.currentQuest = findCurrentQuestFromProgress(merged)
  return merged
}

function mergeNumericScoreField(fieldLabel, existingVal, incomingVal, notes) {
  var ev = asNumber(existingVal)
  var iv = asNumber(incomingVal)
  var next = Math.max(ev, iv)
  if (iv < ev && ev > 0) {
    if (notes) {
      notes.push(fieldLabel + ': kept ' + ev + ' (skipped lower incoming ' + iv + ')')
    }
  }
  return next
}

function averageGradedQuestScoresFromRecord(scoreRecord) {
  var vals = [
    asNumber(scoreRecord.quest1Score),
    asNumber(scoreRecord.quest2Score),
    asNumber(scoreRecord.quest4Score),
    asNumber(scoreRecord.quest5Score),
    asNumber(scoreRecord.quest6Score)
  ]
  var sum = vals.reduce(function (acc, v) {
    return acc + v
  }, 0)
  return Math.round(sum / vals.length) || 0
}

function mergeSyncScoreRecord(userId, scorePayload, updatedAt, mergedProgress, notes) {
  var existing = findRecordByField(SHEETS.scores, HEADERS.scores, 'userId', userId)
  if (!existing) {
    existing = buildDefaultScoreRow(userId)
  }

  var merged = {
    userId: userId,
    quest1Score: mergeNumericScoreField('quest1Score', existing.quest1Score, scorePayload.quest1Score, notes),
    quest2Score: mergeNumericScoreField('quest2Score', existing.quest2Score, scorePayload.quest2Score, notes),
    quest4Score: mergeNumericScoreField('quest4Score', existing.quest4Score, scorePayload.quest4Score, notes),
    quest5Score: mergeNumericScoreField('quest5Score', existing.quest5Score, scorePayload.quest5Score, notes),
    quest6Score: mergeNumericScoreField('quest6Score', existing.quest6Score, scorePayload.quest6Score, notes),
    lastUpdated: updatedAt
  }

  merged.totalScore = averageGradedQuestScoresFromRecord(merged)

  var incomingPassed = String(scorePayload.passed || '').trim().toUpperCase() === 'YES'
  var existingPassed = String(existing.passed || '').trim().toUpperCase() === 'YES'
  var progressPassed = String(mergedProgress.overallStatus || '')
    .trim()
    .toUpperCase() === 'PASSED'

  if (!incomingPassed && existingPassed && String(scorePayload.passed || '').trim().toUpperCase() === 'NO') {
    if (notes) {
      notes.push('passed: kept YES (skipped incoming NO)')
    }
  }

  merged.passed = existingPassed || incomingPassed || progressPassed ? 'YES' : 'NO'
  return merged
}

function logSyncRegressionSkipped(userId, details) {
  var text = String(details || '').trim()
  if (!text) {
    return
  }
  if (text.length > 1800) {
    text = text.slice(0, 1797) + '...'
  }
  var userRecord = findRecordByField(SHEETS.users, HEADERS.users, 'userId', userId)
  var fullName = userRecord ? userRecord.fullName || '' : ''
  logStudentActivity(userId, 'sync_regression_skipped', 'syncUserJourney', text)
  logActivity('sync_regression_skipped', userId, fullName, 'syncUserJourney', text)
}

function syncUserJourney(payload) {
  return withDocumentLock(function () {
    var userRecord = resolveUserRecord(payload)
    var userId = String(
      payload.userId ||
        (payload.progress && payload.progress.userId) ||
        (payload.scores && payload.scores.userId) ||
        (userRecord && userRecord.userId) ||
        ''
    ).trim()
    var progressPayload = payload.progress && typeof payload.progress === 'object' ? payload.progress : {}
    var scorePayload = payload.scores && typeof payload.scores === 'object' ? payload.scores : {}
    var completedQuests = Array.isArray(payload.completedQuests) ? payload.completedQuests : []
    var updatedAt = String(
      progressPayload.lastUpdated || scorePayload.lastUpdated || payload.lastUpdated || new Date().toISOString()
    )
    var syncedQuestIds = []
    var regressionNotes = []
    var bypassRegressionGuard = parseBooleanFlag(payload.allowRegressiveSync, false)

    if (!userId) {
      throw new Error('userId is required.')
    }

    if (bypassRegressionGuard) {
      saveQuestProgressInternal({
        userId: userId,
        quest1Status: progressPayload.quest1Status,
        quest2Status: progressPayload.quest2Status,
        quest3Status: progressPayload.quest3Status,
        quest4Status: progressPayload.quest4Status,
        quest5Status: progressPayload.quest5Status,
        quest6Status: progressPayload.quest6Status,
        endQuestStatus: progressPayload.endQuestStatus,
        overallStatus: progressPayload.overallStatus,
        currentQuest: progressPayload.currentQuest,
        lastUpdated: progressPayload.lastUpdated || updatedAt
      })

      saveQuestScoreInternal({
        userId: userId,
        quest1Score: scorePayload.quest1Score,
        quest2Score: scorePayload.quest2Score,
        quest4Score: scorePayload.quest4Score,
        quest5Score: scorePayload.quest5Score,
        quest6Score: scorePayload.quest6Score,
        totalScore: scorePayload.totalScore,
        passed: scorePayload.passed,
        lastUpdated: scorePayload.lastUpdated || updatedAt
      })
    } else {
      var mergedProgress = mergeSyncProgressRecord(userId, progressPayload, updatedAt, regressionNotes)
      var mergedScores = mergeSyncScoreRecord(userId, scorePayload, updatedAt, mergedProgress, regressionNotes)

      saveQuestProgressInternal(mergedProgress)
      saveQuestScoreInternal(mergedScores)

      if (regressionNotes.length) {
        logSyncRegressionSkipped(userId, regressionNotes.join(' | '))
      }
    }

    completedQuests.forEach(function (questSync) {
      var questId = String(questSync.questId || resolveQuestId(questSync.questName) || '').trim()
      var questName = String(questSync.questName || (QUEST_CONFIG[questId] && QUEST_CONFIG[questId].title) || '').trim()
      var answers = Array.isArray(questSync.answers) ? questSync.answers : []

      if (!questId || !QUEST_CONFIG[questId]) {
        throw new Error('Unknown questId: ' + questId)
      }

      syncedQuestIds.push(questId)
      logStudentActivity(userId, 'quest_completed', QUEST_CONFIG[questId].title, 'Quest marked as completed.')

      if (answers.length) {
        submitQuestAnswersInternal({
          userId: userId,
          questName: questName || QUEST_CONFIG[questId].title,
          answers: answers,
          submittedAt: String(questSync.submittedAt || updatedAt)
        })
      }
    })

    var response = {
      success: true,
      updatedAt: updatedAt,
      syncedQuestIds: syncedQuestIds
    }

    if (parseBooleanFlag(payload.includeFinalSummary, false)) {
      if (!userRecord) {
        userRecord = resolveUserRecord({
          userId: userId,
          email: payload.email
        })
      }

      if (userRecord && normalizeRole(userRecord.role) === STUDENT_ROLE) {
        var userState = getOrCreateUserState(userId)
        response.finalSummary = buildFinalSummary(
          userRecord,
          userState.progress,
          userState.scores,
          userState.responses
        )
      }
    }

    return response
  })
}

function getQuestContent(payload) {
  var questId = String(payload.questId || '').trim()
  var questSlug = String(payload.questSlug || '').trim().toLowerCase()
  var items = getQuestContentRecords().filter(function (row) {
    if (questId && String(row.questId || '').trim() !== questId) {
      return false
    }

    if (questSlug && String(row.questSlug || '').trim().toLowerCase() !== questSlug) {
      return false
    }

    return true
  })

  return {
    success: true,
    items: items,
    updatedAt: new Date().toISOString()
  }
}

function readQuestContentAdminRows() {
  var headers = HEADERS.questContent
  var sheet = getSheet(SHEETS.questContent)
  var values = getSheetValues(sheet)
  var rows = []

  for (var index = 1; index < values.length; index += 1) {
    if (!rowHasValues(values[index])) {
      continue
    }

    var line = values[index]
    var record = {}

    for (var col = 0; col < headers.length; col += 1) {
      record[headers[col]] = line[col]
    }

    rows.push({
      sheetRow: index + 1,
      questId: toTextValue(record.questId),
      questSlug: toTextValue(record.questSlug),
      sectionName: toTextValue(record.sectionName),
      activityType: toTextValue(record.activityType),
      questionId: toTextValue(record.questionId),
      order: asNumber(record.order),
      questionType: toTextValue(record.questionType),
      question: toTextValue(record.question),
      promptText: toTextValue(record.promptText),
      possibleAnswers: toTextValue(record.possibleAnswers),
      correctAnswer: toTextValue(record.correctAnswer),
      explanation: toTextValue(record.explanation),
      points: asNumber(record.points || 1),
      required: parseBooleanFlag(record.required, true),
      sourceNotes: toTextValue(record.sourceNotes),
      inputMode: toTextValue(record.inputMode),
      answerFormat: toTextValue(record.answerFormat)
    })
  }

  return rows
}

function findQuestContentSheetRowIndex(questId, questionId) {
  var headers = HEADERS.questContent
  var values = getSheetValues(getSheet(SHEETS.questContent))
  var questColumn = headers.indexOf('questId')
  var questionColumn = headers.indexOf('questionId')
  var normalizedQuestId = String(questId || '').trim()
  var normalizedQuestionId = String(questionId || '').trim()

  for (var index = 1; index < values.length; index += 1) {
    if (
      String(values[index][questColumn] || '').trim() === normalizedQuestId &&
      String(values[index][questionColumn] || '').trim() === normalizedQuestionId
    ) {
      return index + 1
    }
  }

  return -1
}

function assertQuestContentUniquePair(questId, questionId, exceptSheetRow) {
  var rowIndex = findQuestContentSheetRowIndex(questId, questionId)

  if (rowIndex === -1) {
    return
  }

  if (exceptSheetRow && rowIndex === exceptSheetRow) {
    return
  }

  throw new Error('That question ID is already used for this quest.')
}

function normalizeQuestContentSheetRecord(payload) {
  var source = payload && payload.record ? payload.record : payload || {}
  var possibleAnswersValue = source.possibleAnswers
  var possibleAnswersText = ''

  if (Array.isArray(possibleAnswersValue)) {
    possibleAnswersText = JSON.stringify(possibleAnswersValue)
  } else if (possibleAnswersValue !== undefined && possibleAnswersValue !== null) {
    possibleAnswersText = toTextValue(possibleAnswersValue)
  }

  var correctAnswerValue = source.correctAnswer
  var correctAnswerText = ''

  if (typeof correctAnswerValue === 'object' && correctAnswerValue !== null) {
    correctAnswerText = JSON.stringify(correctAnswerValue)
  } else if (correctAnswerValue !== undefined && correctAnswerValue !== null) {
    correctAnswerText = toTextValue(correctAnswerValue)
  }

  var orderValue = asNumber(source.order)
  var pointsRaw = source.points
  var pointsValue =
    pointsRaw === undefined || pointsRaw === null || pointsRaw === ''
      ? 1
      : asNumber(pointsRaw)

  if (pointsValue < 0) {
    pointsValue = 1
  }

  return {
    questId: toTextValue(source.questId).trim(),
    questSlug: toTextValue(source.questSlug).trim(),
    sectionName: toTextValue(source.sectionName).trim() || 'main',
    activityType: toTextValue(source.activityType).trim() || 'quiz',
    questionId: toTextValue(source.questionId).trim(),
    order: orderValue > 0 ? orderValue : 1,
    questionType: toTextValue(source.questionType).trim() || 'short_answer',
    question: toTextValue(source.question).trim(),
    promptText: toTextValue(source.promptText),
    possibleAnswers: possibleAnswersText,
    correctAnswer: correctAnswerText,
    explanation: toTextValue(source.explanation),
    points: pointsValue,
    required: parseBooleanFlag(source.required, true) ? 'TRUE' : 'FALSE',
    sourceNotes: toTextValue(source.sourceNotes),
    inputMode: toTextValue(source.inputMode),
    answerFormat: toTextValue(source.answerFormat)
  }
}

function validateQuestContentSheetRecord(record) {
  if (!record.questId) {
    throw new Error('Quest ID is required.')
  }

  if (!record.questionId) {
    throw new Error('Question ID is required.')
  }

  if (!record.question) {
    throw new Error('Question text is required.')
  }
}

function writeQuestContentRowAt(sheetRow, record) {
  var sheet = getSheet(SHEETS.questContent)
  var headers = HEADERS.questContent
  var row = headers.map(function (header) {
    return record[header] !== undefined && record[header] !== null ? record[header] : ''
  })

  sheet.getRange(sheetRow, 1, 1, headers.length).setValues([row])
}

function listAdminQuestContent(payload) {
  requireAdminUser(payload)

  return {
    success: true,
    items: readQuestContentAdminRows(),
    updatedAt: new Date().toISOString()
  }
}

function createAdminQuestContent(payload) {
  return withDocumentLock(function () {
    requireAdminUser(payload)

    var record = normalizeQuestContentSheetRecord(payload)
    validateQuestContentSheetRecord(record)
    assertQuestContentUniquePair(record.questId, record.questionId, 0)

    appendRecord(SHEETS.questContent, HEADERS.questContent, record)

    var createdRow = findQuestContentSheetRowIndex(record.questId, record.questionId)
    var adminRecord = readQuestContentAdminRows().find(function (item) {
      return item.sheetRow === createdRow
    })

    logActivity(
      'quest_content_create',
      payload.requestingUserId,
      payload.requestingEmail || '',
      'QuestContent',
      record.questId + ' / ' + record.questionId
    )

    return {
      success: true,
      item: adminRecord || { sheetRow: createdRow, questId: record.questId, questionId: record.questionId },
      updatedAt: new Date().toISOString()
    }
  })
}

function updateAdminQuestContent(payload) {
  return withDocumentLock(function () {
    requireAdminUser(payload)

    var sheetRow = asNumber(payload.sheetRow)
    var sheet = getSheet(SHEETS.questContent)
    var lastRow = sheet.getLastRow()

    if (sheetRow < 2 || sheetRow > lastRow) {
      throw new Error('Invalid quest content row.')
    }

    var record = normalizeQuestContentSheetRecord(payload)
    validateQuestContentSheetRecord(record)
    assertQuestContentUniquePair(record.questId, record.questionId, sheetRow)

    writeQuestContentRowAt(sheetRow, record)

    var adminRecord = readQuestContentAdminRows().find(function (item) {
      return item.sheetRow === sheetRow
    })

    logActivity(
      'quest_content_update',
      payload.requestingUserId,
      payload.requestingEmail || '',
      'QuestContent',
      record.questId + ' / ' + record.questionId
    )

    return {
      success: true,
      item: adminRecord || { sheetRow: sheetRow, questId: record.questId, questionId: record.questionId },
      updatedAt: new Date().toISOString()
    }
  })
}

function deleteAdminQuestContent(payload) {
  return withDocumentLock(function () {
    requireAdminUser(payload)

    var sheetRow = asNumber(payload.sheetRow)

    if (sheetRow >= 2) {
      getSheet(SHEETS.questContent).deleteRow(sheetRow)
      logActivity(
        'quest_content_delete',
        payload.requestingUserId,
        payload.requestingEmail || '',
        'QuestContent',
        'row ' + sheetRow
      )

      return {
        success: true,
        updatedAt: new Date().toISOString()
      }
    }

    var questId = toTextValue(payload.questId).trim()
    var questionId = toTextValue(payload.questionId).trim()
    var rowIndex = findQuestContentSheetRowIndex(questId, questionId)

    if (rowIndex === -1) {
      throw new Error('Quest question row not found.')
    }

    getSheet(SHEETS.questContent).deleteRow(rowIndex)
    logActivity(
      'quest_content_delete',
      payload.requestingUserId,
      payload.requestingEmail || '',
      'QuestContent',
      questId + ' / ' + questionId
    )

    return {
      success: true,
      updatedAt: new Date().toISOString()
    }
  })
}

function getFinalSummary(payload) {
  var userRecord = resolveUserRecord(payload)

  if (!userRecord) {
    throw new Error('User not found.')
  }

  if (normalizeRole(userRecord.role) !== STUDENT_ROLE) {
    throw new Error('Only student accounts have quest summaries.')
  }

  var userState = getOrCreateUserState(userRecord.userId)

  return {
    success: true,
    finalSummary: buildFinalSummary(userRecord, userState.progress, userState.scores, userState.responses),
    updatedAt: userState.progress.lastUpdated
  }
}

function getAdminSummary(payload) {
  requireAdminUser(payload)

  var students = buildAllStudentSnapshots()

  return {
    success: true,
    summary: buildAdminSummary(students),
    updatedAt: new Date().toISOString()
  }
}

function getAllStudents(payload) {
  requireAdminUser(payload)

  var students = buildAllStudentSnapshots()
  var filteredStudents = applyStudentFilters(students, payload)
  var sortedStudents = sortStudents(
    filteredStudents,
    String(payload.sortBy || 'name'),
    String(payload.sortDirection || 'asc')
  )

  return {
    success: true,
    students: sortedStudents,
    updatedAt: new Date().toISOString()
  }
}

function getStudentDetails(payload) {
  requireAdminUser(payload)

  var detail = buildStudentDetailByUserId(String(payload.targetUserId || '').trim())

  return {
    success: true,
    detail: detail,
    updatedAt: new Date().toISOString()
  }
}

function getLeaderboard(payload) {
  requireAdminUser(payload)

  var students = buildAllStudentSnapshots()

  return {
    success: true,
    leaderboard: buildLeaderboard(students, payload),
    updatedAt: new Date().toISOString()
  }
}

function getSectionSummary(payload) {
  requireAdminUser(payload)

  var students = buildAllStudentSnapshots()

  return {
    success: true,
    sections: buildSectionSummary(students),
    updatedAt: new Date().toISOString()
  }
}

function getStudentResponses(payload) {
  requireAdminUser(payload)

  var detail = buildStudentDetailByUserId(String(payload.targetUserId || '').trim())

  return {
    success: true,
    responses: detail.responses,
    updatedAt: new Date().toISOString()
  }
}

function generateStudentReportData(payload) {
  requireAdminUser(payload)

  var detail = buildStudentDetailByUserId(String(payload.targetUserId || '').trim())

  return {
    success: true,
    report: detail,
    updatedAt: new Date().toISOString()
  }
}

function getAdminActivityLogs(payload) {
  requireAdminUser(payload)

  return {
    success: true,
    logs: buildAdminActivityLogs(),
    updatedAt: new Date().toISOString()
  }
}

function getStudentSubmissionRecords(payload) {
  requireAdminUser(payload)

  return {
    success: true,
    records: buildStudentSubmissionRecords(),
    updatedAt: new Date().toISOString()
  }
}

function getPassedStudents(payload) {
  requireAdminUser(payload)

  var students = buildAllStudentSnapshots().filter(function (student) {
    return student.passed
  })

  return {
    success: true,
    students: students,
    updatedAt: new Date().toISOString()
  }
}

function getAllQuestProgress(payload) {
  requireAdminUser(payload)

  var dataset = buildStudentDataset()
  var questProgressRecords = []

  dataset.forEach(function (record) {
    var user = normalizeUserRecord(record.user)
    var student = buildStudentSnapshot(record.user, record.progress, record.scores, record.responses)

    QUEST_SEQUENCE.forEach(function (questId, index) {
      var questConfig = QUEST_CONFIG[questId]
      var questStatus = toTextValue(record.progress[questConfig.progressField] || '')
      var rawScoreValue = questConfig.scoreField ? record.scores[questConfig.scoreField] : ''
      var scoreValue = questConfig.scoreField ? asNumber(rawScoreValue) : ''

      questProgressRecords.push({
        userId: user.userId,
        studentName: user.fullName,
        section: user.section || 'Unassigned',
        grade: user.grade || '',
        questId: questId,
        questTitle: questConfig.title,
        questStatus: questStatus,
        score: scoreValue > 0 ? scoreValue : '',
        lastUpdated: student.updatedAt || student.createdAt || '',
        createdAt: user.createdAt || ''
      })
    })
  })

  return {
    success: true,
    records: questProgressRecords,
    updatedAt: new Date().toISOString()
  }
}

function createStudent(payload) {
  requireAdminUser(payload)

  return withDocumentLock(function () {
    var fullName = String(payload.fullName || '').trim()
    var username = normalizeUsername(payload.username)
    var email = normalizeEmail(payload.email)
    var birthday = String(payload.birthday || '').trim()
    var password = String(payload.passwordHash || payload.password || '').trim()
    var section = String(payload.section || '').trim()
    var accountStatus = normalizeAccountStatus(payload.accountStatus)

    if (!fullName || !username || !email || !birthday || !password || !section) {
      throw new Error('Full name, username, email, birthday, section, and password are required.')
    }

    if (findUserByEmail(email)) {
      throw new Error('An account with that email already exists.')
    }

    if (findUserByUsername(username)) {
      throw new Error('That username is already taken.')
    }

    var userId = Utilities.getUuid()
    var createdAt = new Date().toISOString()
    var userRecord = {
      userId: userId,
      fullName: fullName,
      username: username,
      email: email,
      birthday: birthday,
      password: password,
      section: section,
      role: STUDENT_ROLE,
      accountStatus: accountStatus,
      createdAt: createdAt,
      updatedAt: createdAt
    }

    appendRecord(SHEETS.users, HEADERS.users, userRecord)
    upsertByField(SHEETS.progress, HEADERS.progress, 'userId', userId, buildDefaultProgressRow(userId))
    upsertByField(SHEETS.scores, HEADERS.scores, 'userId', userId, buildDefaultScoreRow(userId))
    logActivity('student_created', userId, fullName, 'Users', 'Student account created by teacher.')

    return {
      success: true,
      student: buildUserResponse(userRecord),
      updatedAt: createdAt
    }
  })
}

function updateStudent(payload) {
  requireAdminUser(payload)

  return withDocumentLock(function () {
    var userId = String(payload.targetUserId || '').trim()
    var userRecord = findRecordByField(SHEETS.users, HEADERS.users, 'userId', userId)

    if (!userRecord || normalizeRole(userRecord.role) !== STUDENT_ROLE) {
      throw new Error('Student record not found.')
    }

    var nextEmail = normalizeEmail(payload.email || userRecord.email)
    var nextUsername = normalizeUsername(payload.username || userRecord.username)
    var conflictingEmailUser = findUserByEmail(nextEmail)
    var conflictingUsernameUser = findUserByUsername(nextUsername)

    if (conflictingEmailUser && String(conflictingEmailUser.userId || '') !== userId) {
      throw new Error('An account with that email already exists.')
    }

    if (conflictingUsernameUser && String(conflictingUsernameUser.userId || '') !== userId) {
      throw new Error('That username is already taken.')
    }

    var updatedStudent = {
      userId: userRecord.userId,
      fullName: String(payload.fullName || userRecord.fullName || '').trim(),
      username: nextUsername,
      email: nextEmail,
      birthday: String(payload.birthday || userRecord.birthday || '').trim(),
      password: String(payload.passwordHash || userRecord.password || '').trim(),
      section: String(payload.section || userRecord.section || '').trim(),
      role: STUDENT_ROLE,
      accountStatus: normalizeAccountStatus(payload.accountStatus || userRecord.accountStatus),
      createdAt: userRecord.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    upsertByField(SHEETS.users, HEADERS.users, 'userId', userId, updatedStudent)
    logActivity('student_updated', userId, updatedStudent.fullName, 'Users', 'Student account updated by teacher.')

    return {
      success: true,
      student: buildUserResponse(updatedStudent),
      updatedAt: updatedStudent.updatedAt
    }
  })
}

function setStudentAccountStatus(payload) {
  requireAdminUser(payload)

  return withDocumentLock(function () {
    var userId = String(payload.targetUserId || '').trim()
    var userRecord = findRecordByField(SHEETS.users, HEADERS.users, 'userId', userId)

    if (!userRecord || normalizeRole(userRecord.role) !== STUDENT_ROLE) {
      throw new Error('Student record not found.')
    }

    var nextStatus = normalizeAccountStatus(payload.accountStatus)
    var updatedStudent = {
      userId: userRecord.userId,
      fullName: userRecord.fullName || '',
      username: normalizeUsername(userRecord.username),
      email: normalizeEmail(userRecord.email),
      birthday: userRecord.birthday || '',
      password: userRecord.password || '',
      section: userRecord.section || '',
      role: STUDENT_ROLE,
      accountStatus: nextStatus,
      createdAt: userRecord.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    upsertByField(SHEETS.users, HEADERS.users, 'userId', userId, updatedStudent)
    logActivity(
      nextStatus === 'BANNED' ? 'student_banned' : 'student_unbanned',
      userId,
      updatedStudent.fullName,
      'Users',
      nextStatus === 'BANNED' ? 'Student login access blocked.' : 'Student login access restored.'
    )

    return {
      success: true,
      student: buildUserResponse(updatedStudent),
      updatedAt: updatedStudent.updatedAt
    }
  })
}

function deleteStudent(payload) {
  requireAdminUser(payload)

  return withDocumentLock(function () {
    var userId = String(payload.targetUserId || '').trim()
    var userRecord = findRecordByField(SHEETS.users, HEADERS.users, 'userId', userId)

    if (!userRecord || normalizeRole(userRecord.role) !== STUDENT_ROLE) {
      throw new Error('Student record not found.')
    }

    deleteRecordsByField(SHEETS.users, HEADERS.users, 'userId', userId)
    deleteRecordsByField(SHEETS.progress, HEADERS.progress, 'userId', userId)
    deleteRecordsByField(SHEETS.scores, HEADERS.scores, 'userId', userId)
    deleteRecordsByField(SHEETS.responses, HEADERS.responses, 'userId', userId)
    deleteRecordsByField(SHEETS.activityLogs, HEADERS.activityLogs, 'userId', userId)

    return {
      success: true,
      student: buildUserResponse(userRecord),
      updatedAt: new Date().toISOString()
    }
  })
}

function buildDefaultProgressRow(userId) {
  var timestamp = new Date().toISOString()

  return {
    userId: userId,
    quest1Status: 'Unlocked',
    quest2Status: 'Locked',
    quest3Status: 'Locked',
    quest4Status: 'Locked',
    quest5Status: 'Locked',
    quest6Status: 'Locked',
    endQuestStatus: 'Locked',
    overallStatus: 'NOT_STARTED',
    currentQuest: 'quest-1',
    lastUpdated: timestamp
  }
}

function buildDefaultScoreRow(userId) {
  var timestamp = new Date().toISOString()

  return {
    userId: userId,
    quest1Score: 0,
    quest2Score: 0,
    quest4Score: 0,
    quest5Score: 0,
    quest6Score: 0,
    totalScore: 0,
    passed: 'NO',
    lastUpdated: timestamp
  }
}

function buildStoredQuestionValue(answerRow) {
  var questionKey = toTextValue(answerRow.questionKey).trim()
  var questionLabel = toTextValue(answerRow.question || answerRow.questionLabel).trim()

  if (questionKey && questionLabel) {
    return questionKey + '::' + questionLabel
  }

  return questionLabel || questionKey
}

function replaceQuestResponses(userId, questName, answers, submittedAt) {
  var sheet = getSheet(SHEETS.responses)
  var values = getSheetValues(sheet)

  for (var index = values.length - 1; index >= 1; index -= 1) {
    if (
      String(values[index][0] || '') === String(userId || '') &&
      String(values[index][1] || '') === String(questName || '')
    ) {
      sheet.deleteRow(index + 1)
    }
  }

  if (!answers.length) {
    return
  }

  var rows = answers.map(function (answerRow) {
    var normalizedAnswer = answerRow && typeof answerRow === 'object' ? answerRow : {}

    return [
      userId,
      questName,
      buildStoredQuestionValue(normalizedAnswer),
      toTextValue(normalizedAnswer.answer),
      submittedAt
    ]
  })

  sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, HEADERS.responses.length).setValues(rows)
}

function buildResponseIndexByQuest(responseRows) {
  return (responseRows || []).reduce(function (result, row) {
    var questId = resolveQuestId(row.questName)

    if (!questId) {
      return result
    }

    if (!result[questId]) {
      result[questId] = {
        rows: [],
        submittedAt: ''
      }
    }

    result[questId].rows.push(row)

    if (String(row.submittedAt || '').localeCompare(String(result[questId].submittedAt || '')) > 0) {
      result[questId].submittedAt = row.submittedAt || ''
    }

    return result
  }, {})
}

function parseQuestThreeReadCount(value) {
  var match = toTextValue(value).match(/^\s*(\d+)/)
  return match ? asNumber(match[1]) : asNumber(value)
}

function parseBooleanLike(value) {
  var normalized = toTextValue(value).trim().toLowerCase()

  return (
    normalized === 'true' ||
    normalized === 'yes' ||
    normalized === 'completed' ||
    normalized.indexOf('complete') !== -1
  )
}

function buildQuestSixFallbackAssessmentResult(scorePercent, totalQuestions) {
  var resolvedTotalQuestions = totalQuestions || 10
  var passScore = QUEST_SIX_PASS_SCORE
  var passed = scorePercent >= passScore
  var correctCount = Math.round((scorePercent / 100) * resolvedTotalQuestions)

  return {
    correctCount: correctCount,
    totalQuestions: resolvedTotalQuestions,
    scorePercent: scorePercent,
    passScore: passScore,
    passed: passed,
    sectionResults: [],
    questionResults: {},
    message: passed
      ? 'The Royal Trial is complete. Your saved score is ' + scorePercent + '%.'
      : 'The Royal Trial score is ' + scorePercent + '%. Earn a perfect score to unlock END QUEST.'
  }
}

function normalizeQuestContentSectionName(value) {
  var sectionName = toTextValue(value).trim()
  return sectionName || 'main'
}

function formatQuestContentSectionTitle(sectionName) {
  var normalizedValue = normalizeQuestContentSectionName(sectionName)

  if (normalizedValue === 'main') {
    return 'Main'
  }

  return normalizedValue
    .split(/[-_\s]+/)
    .filter(function (token) {
      return token
    })
    .map(function (token) {
      return token.charAt(0).toUpperCase() + token.slice(1)
    })
    .join(' ')
}

function parseQuestContentCorrectAnswer(value) {
  var normalizedValue = toTextValue(value).trim()

  if (!normalizedValue) {
    return ''
  }

  if (
    (normalizedValue.charAt(0) === '{' && normalizedValue.slice(-1) === '}') ||
    (normalizedValue.charAt(0) === '[' && normalizedValue.slice(-1) === ']')
  ) {
    try {
      return JSON.parse(normalizedValue)
    } catch (error) {
      return normalizedValue
    }
  }

  return normalizedValue
}

function isQuestContentMathQuestion(question) {
  return (
    String(question.questionType || '').toLowerCase() === 'computed_response' ||
    String(question.inputMode || '').toLowerCase() === 'math' ||
    String(question.answerFormat || '').toLowerCase() === 'math_expression'
  )
}

function tokenizeMathExpression(expression) {
  var normalizedExpression = toTextValue(expression)
    .trim()
    .replace(/[×xX]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[−–—]/g, '-')
  var tokens = []
  var index = 0

  while (index < normalizedExpression.length) {
    var character = normalizedExpression.charAt(index)

    if (/\s/.test(character)) {
      index += 1
      continue
    }

    if (character === '+' || character === '-' || character === '*' || character === '/' || character === '(' || character === ')') {
      tokens.push({
        type: character === '(' || character === ')' ? 'paren' : 'operator',
        value: character
      })
      index += 1
      continue
    }

    if (/[0-9.]/.test(character)) {
      var endIndex = index + 1

      while (endIndex < normalizedExpression.length && /[0-9.]/.test(normalizedExpression.charAt(endIndex))) {
        endIndex += 1
      }

      var numberToken = normalizedExpression.slice(index, endIndex)
      var parsedNumber = Number(numberToken)

      if (!isFinite(parsedNumber)) {
        throw new Error('Invalid math expression.')
      }

      tokens.push({
        type: 'number',
        value: parsedNumber
      })
      index = endIndex
      continue
    }

    throw new Error('Unsupported math expression.')
  }

  return tokens
}

function parseMathExpressionValue(expression) {
  var tokens = tokenizeMathExpression(expression)
  var cursor = 0

  function peek() {
    return tokens[cursor] || null
  }

  function consume() {
    var token = tokens[cursor] || null
    cursor += 1
    return token
  }

  function parsePrimary() {
    var token = peek()

    if (!token) {
      throw new Error('Unexpected end of expression.')
    }

    if (token.type === 'operator' && (token.value === '+' || token.value === '-')) {
      consume()
      var unaryValue = parsePrimary()
      return token.value === '-' ? -unaryValue : unaryValue
    }

    if (token.type === 'number') {
      consume()
      return token.value
    }

    if (token.type === 'paren' && token.value === '(') {
      consume()
      var nestedValue = parseExpression()
      var closingToken = consume()

      if (!closingToken || closingToken.type !== 'paren' || closingToken.value !== ')') {
        throw new Error('Missing closing parenthesis.')
      }

      return nestedValue
    }

    throw new Error('Invalid expression.')
  }

  function parseTerm() {
    var value = parsePrimary()

    while (peek() && peek().type === 'operator' && (peek().value === '*' || peek().value === '/')) {
      var operator = consume().value
      var nextValue = parsePrimary()

      if (operator === '*') {
        value *= nextValue
      } else {
        if (nextValue === 0) {
          throw new Error('Division by zero.')
        }

        value /= nextValue
      }
    }

    return value
  }

  function parseExpression() {
    var value = parseTerm()

    while (peek() && peek().type === 'operator' && (peek().value === '+' || peek().value === '-')) {
      var operator = consume().value
      var nextValue = parseTerm()
      value = operator === '+' ? value + nextValue : value - nextValue
    }

    return value
  }

  var finalValue = parseExpression()

  if (cursor < tokens.length) {
    throw new Error('Unexpected trailing token.')
  }

  return finalValue
}

function evaluateMathExpressionValue(expression) {
  var normalizedValue = toTextValue(expression).trim()

  if (!normalizedValue) {
    return {
      valid: false,
      value: NaN
    }
  }

  try {
    var evaluatedValue = parseMathExpressionValue(normalizedValue)

    if (!isFinite(evaluatedValue)) {
      throw new Error('Expression is not finite.')
    }

    return {
      valid: true,
      value: Math.round(evaluatedValue * 1000000000) / 1000000000
    }
  } catch (error) {
    return {
      valid: false,
      value: NaN
    }
  }
}

function buildQuestSixQuestionBank() {
  return getQuestContentRecords()
    .filter(function (row) {
      return row.questId === 'quest-5'
    })
    .map(function (row) {
      return {
        key: row.questionId,
        prompt: row.question,
        questionType: row.questionType,
        correctAnswer: parseQuestContentCorrectAnswer(row.correctAnswer),
        explanation: row.explanation,
        sectionId: normalizeQuestContentSectionName(row.sectionName),
        sectionTitle: formatQuestContentSectionTitle(row.sectionName),
        inputMode: row.inputMode,
        answerFormat: row.answerFormat
      }
    })
}

function buildQuestSixSections(questionBank) {
  var sectionMap = {}

  questionBank.forEach(function (question) {
    if (!sectionMap[question.sectionId]) {
      sectionMap[question.sectionId] = {
        id: question.sectionId,
        title: question.sectionTitle,
        questions: []
      }
    }

    sectionMap[question.sectionId].questions.push(question)
  })

  return Object.keys(sectionMap).map(function (sectionId) {
    return sectionMap[sectionId]
  })
}

function isQuestSixAnswerCorrect(question, value) {
  if (isQuestContentMathQuestion(question)) {
    var userValue = evaluateMathExpressionValue(value)
    var correctValue = evaluateMathExpressionValue(question.correctAnswer)
    return userValue.valid && correctValue.valid && Math.abs(userValue.value - correctValue.value) <= 1e-9
  }

  return toTextValue(value).trim().toLowerCase() === toTextValue(question.correctAnswer).trim().toLowerCase()
}

function formatQuestSixAnswer(question, value) {
  var normalizedValue = toTextValue(value).trim()

  if (!normalizedValue) {
    return 'No answer'
  }

  if (isQuestContentMathQuestion(question)) {
    var evaluatedValue = evaluateMathExpressionValue(normalizedValue)

    if (!evaluatedValue.valid) {
      return normalizedValue
    }

    var formattedMathValue = String(evaluatedValue.value)
    return normalizedValue === formattedMathValue
      ? formattedMathValue
      : normalizedValue + ' (= ' + formattedMathValue + ')'
  }

  return normalizedValue
}

function buildQuestSixAssessmentResult(answer, fallbackScorePercent) {
  var normalizedAnswer = answer || {}
  var questionBank = buildQuestSixQuestionBank()
  var totalConfiguredQuestions = questionBank.length || 10
  var hasSavedAnswers = Object.keys(normalizedAnswer).some(function (key) {
    return key !== 'assessmentResult' && key !== 'gradingResult' && toTextValue(normalizedAnswer[key]).trim() !== ''
  })

  if (!hasSavedAnswers) {
    return buildQuestSixFallbackAssessmentResult(asNumber(fallbackScorePercent), totalConfiguredQuestions)
  }

  if (!questionBank.length) {
    return buildQuestSixFallbackAssessmentResult(asNumber(fallbackScorePercent), totalConfiguredQuestions)
  }

  var correctCount = 0
  var questionResults = {}
  var sectionResults = buildQuestSixSections(questionBank).map(function (section) {
    var sectionCorrectCount = 0

    section.questions.forEach(function (question) {
      var isCorrect = isQuestSixAnswerCorrect(question, normalizedAnswer[question.key])

      if (isCorrect) {
        correctCount += 1
        sectionCorrectCount += 1
      }

      questionResults[question.key] = {
        prompt: question.prompt,
        sectionTitle: section.title,
        correct: isCorrect,
        userAnswer: formatQuestSixAnswer(question, normalizedAnswer[question.key]),
        correctAnswer: formatQuestSixAnswer(question, question.correctAnswer),
        explanation: question.explanation || ''
      }
    })

    return {
      id: section.id,
      title: section.title,
      correctCount: sectionCorrectCount,
      totalQuestions: section.questions.length
    }
  })
  var totalQuestions = sectionResults.reduce(function (sum, section) {
    return sum + section.totalQuestions
  }, 0)
  var scorePercent = totalQuestions
    ? Math.round((correctCount / totalQuestions) * 100)
    : asNumber(fallbackScorePercent)
  var passScore = QUEST_SIX_PASS_SCORE
  var passed = scorePercent >= passScore

  return {
    correctCount: correctCount,
    totalQuestions: totalQuestions,
    scorePercent: scorePercent,
    passScore: passScore,
    passed: passed,
    sectionResults: sectionResults,
    questionResults: questionResults,
    message: passed
      ? 'The Royal Trial is complete. You scored ' + correctCount + '/' + totalQuestions + ' (' + scorePercent + '%). END QUEST is now unlocked.'
      : 'You scored ' + correctCount + '/' + totalQuestions + ' (' + scorePercent + '%). Earn a perfect score to unlock END QUEST.'
  }
}

function buildAnswerFromStoredResponses(questId, responseEntry, scoreRecord) {
  var rows = responseEntry && responseEntry.rows ? responseEntry.rows : []

  if (!rows.length) {
    if (questId === 'quest-5' && asNumber(scoreRecord.quest6Score) > 0) {
      return {
        assessmentResult: buildQuestSixFallbackAssessmentResult(
          asNumber(scoreRecord.quest6Score),
          buildQuestSixQuestionBank().length || 10
        )
      }
    }

    if (questId === 'end-quest' && String(scoreRecord.passed || 'NO') === 'YES') {
      return {
        finalStatus: 'PASSED'
      }
    }

    return ''
  }

  if (questId === 'quest-3') {
    var questThreeAnswer = {
      currentScene: 1,
      scenesRead: 0,
      lessonRead: false,
      finalHall: ''
    }

    rows.forEach(function (row) {
      var parsedRow = parseStoredResponseRow(row)
      var answerValue = toTextValue(row.answer)

      if (parsedRow.questionKey === 'scenesRead') {
        questThreeAnswer.scenesRead = parseQuestThreeReadCount(answerValue)
      } else if (parsedRow.questionKey === 'lessonRead') {
        questThreeAnswer.lessonRead = parseBooleanLike(answerValue)
      } else if (parsedRow.questionKey === 'finalHall') {
        questThreeAnswer.finalHall = answerValue
      }
    })

    if (questThreeAnswer.lessonRead) {
      questThreeAnswer.currentScene = 3
      if (!questThreeAnswer.scenesRead) {
        questThreeAnswer.scenesRead = 3
      }
    } else {
      questThreeAnswer.currentScene = Math.min(3, Math.max(1, questThreeAnswer.scenesRead + 1))
    }

    return questThreeAnswer
  }

  if (questId === 'end-quest') {
    return {
      finalStatus: String(rows[0].answer || 'PASSED')
    }
  }

  var answer = {}
  var hasNamedFields = false

  rows.forEach(function (row) {
    var parsedRow = parseStoredResponseRow(row)

    if (parsedRow.questionKey) {
      answer[parsedRow.questionKey] = toTextValue(row.answer)
      hasNamedFields = true
    }
  })

  if (!hasNamedFields) {
    return toTextValue(rows[0].answer)
  }

  if (questId === 'quest-5') {
    answer.assessmentResult = buildQuestSixAssessmentResult(
      answer,
      asNumber(scoreRecord.quest6Score)
    )
  }

  return answer
}

function buildQuestRecordFromSheetData(questId, progressRecord, scoreRecord, responseEntry) {
  var progressField = QUEST_CONFIG[questId].progressField
  var status = String(progressRecord[progressField] || (questId === 'quest-1' ? 'Unlocked' : 'Locked'))
  var answer = buildAnswerFromStoredResponses(questId, responseEntry, scoreRecord)
  var scoreField = QUEST_CONFIG[questId].scoreField
  var scoreValue = scoreField ? asNumber(scoreRecord[scoreField]) : 0
  var started = status === 'In Progress' || status === 'Completed'
  var completed = status === 'Completed'
  var passed = completed

  if (!started) {
    if (typeof answer === 'string') {
      started = String(answer || '').trim() !== ''
    } else {
      started = Object.keys(answer || {}).length > 0
    }
  }

  if (scoreField && scoreValue > 0) {
    started = true

    if (questId === 'quest-5') {
      passed = scoreValue >= QUEST_SIX_PASS_SCORE
      completed = completed || passed
    } else {
      completed = true
      passed = true
    }
  }

  if (questId === 'end-quest') {
    passed = String(progressRecord.overallStatus || '') === 'PASSED'
    completed = completed || passed
    started = started || completed
  }

  var timestamp =
    (responseEntry && responseEntry.submittedAt) ||
    progressRecord.lastUpdated ||
    scoreRecord.lastUpdated ||
    ''

  return {
    started: Boolean(started),
    completed: Boolean(completed),
    passed: Boolean(passed),
    attempts: started ? 1 : 0,
    answer: answer,
    startedAt: started ? timestamp : '',
    completedAt: completed ? timestamp : ''
  }
}

function buildJourneySummaryFromAppState(appState) {
  var mainQuestCount = 0
  var passedMainQuestCount = 0
  var completedStageCount = 0

  QUEST_SEQUENCE.forEach(function (questId) {
    var record = appState.quests[questId] || {}

    if (record.completed) {
      completedStageCount += 1
    }

    if (questId !== 'end-quest') {
      mainQuestCount += 1

      if (record.passed) {
        passedMainQuestCount += 1
      }
    }
  })

  return {
    completedStages: completedStageCount,
    totalStages: QUEST_SEQUENCE.length,
    passedMainQuests: passedMainQuestCount,
    totalMainQuests: mainQuestCount,
    progressPercent: Math.round((completedStageCount / Math.max(QUEST_SEQUENCE.length, 1)) * 100),
    mainQuestPercent: Math.round((passedMainQuestCount / Math.max(mainQuestCount, 1)) * 100)
  }
}

function buildAppState(progressRecord, scoreRecord, responseRows) {
  var responseIndex = buildResponseIndexByQuest(responseRows)
  var lastUpdatedAt = progressRecord.lastUpdated || scoreRecord.lastUpdated || ''
  var overallStatus = String(progressRecord.overallStatus || 'NOT_STARTED')
  var quests = {}

  QUEST_SEQUENCE.forEach(function (questId) {
    quests[questId] = buildQuestRecordFromSheetData(
      questId,
      progressRecord,
      scoreRecord,
      responseIndex[questId] || null
    )
  })

  var scores = {
    quest1Score: asNumber(scoreRecord.quest1Score),
    quest2Score: asNumber(scoreRecord.quest2Score),
    quest4Score: asNumber(scoreRecord.quest4Score),
    quest5Score: asNumber(scoreRecord.quest5Score),
    quest6Score: asNumber(scoreRecord.quest6Score),
    totalScore: asNumber(scoreRecord.totalScore),
    passed: String(scoreRecord.passed || 'NO') === 'YES' || overallStatus === 'PASSED',
    lastUpdated: scoreRecord.lastUpdated || lastUpdatedAt
  }
  var journeySummary = buildJourneySummaryFromAppState({
    quests: quests
  })
  var awardedAt = overallStatus === 'PASSED' ? lastUpdatedAt : ''

  return {
    quests: quests,
    overallStatus: overallStatus,
    completedAt: awardedAt,
    lastUpdatedAt: lastUpdatedAt,
    journeySummary: journeySummary,
    scores: scores,
    finalResult: {
      status: overallStatus === 'PASSED' ? 'PASSED' : 'NOT_PASSED',
      awardedAt: awardedAt,
      summary: journeySummary
    }
  }
}

function buildFinalSummary(userRecord, progressRecord, scoreRecord, responseRows) {
  var appState = buildAppState(progressRecord, scoreRecord, responseRows)

  return {
    learner: buildUserResponse(userRecord),
    status: appState.finalResult.status,
    awardedAt: appState.finalResult.awardedAt,
    summary: appState.journeySummary,
    scores: appState.scores
  }
}

function buildAllStudentSnapshots() {
  return buildStudentDataset().map(function (record) {
    return buildStudentSnapshot(record.user, record.progress, record.scores, record.responses)
  })
}

function buildStudentDataset() {
  var users = getSheetRecords(SHEETS.users, HEADERS.users).filter(function (user) {
    return normalizeRole(user.role) === STUDENT_ROLE
  })
  var progressIndex = indexRecordsByField(getSheetRecords(SHEETS.progress, HEADERS.progress), 'userId')
  var scoreIndex = indexRecordsByField(getSheetRecords(SHEETS.scores, HEADERS.scores), 'userId')
  var responseIndex = groupRecordsByField(getSheetRecords(SHEETS.responses, HEADERS.responses), 'userId')

  return users.map(function (user) {
    return {
      user: normalizeUserRecord(user),
      progress: progressIndex[user.userId] || buildDefaultProgressRow(user.userId),
      scores: scoreIndex[user.userId] || buildDefaultScoreRow(user.userId),
      responses: responseIndex[user.userId] || []
    }
  })
}

function buildStudentDetailByUserId(userId) {
  if (!userId) {
    throw new Error('targetUserId is required.')
  }

  var records = buildStudentDataset()
  var targetRecord = records.find(function (record) {
    return String(record.user.userId || '') === String(userId)
  })

  if (!targetRecord) {
    throw new Error('Student record not found.')
  }

  return buildStudentDetail(
    targetRecord.user,
    targetRecord.progress,
    targetRecord.scores,
    targetRecord.responses
  )
}

function buildStudentSnapshot(userRecord, progressRecord, scoreRecord, responseRows) {
  var normalizedUser = normalizeUserRecord(userRecord)
  var questStatuses = buildQuestStatuses(progressRecord)
  var completedQuests = questStatuses.filter(function (item) {
    return item.status === 'Completed'
  })
  var missingQuests = questStatuses.filter(function (item) {
    return item.status !== 'Completed'
  })
  var currentQuest = String(progressRecord.currentQuest || findCurrentQuestFromProgress(progressRecord))
  var passed = String(scoreRecord.passed || 'NO') === 'YES' || String(progressRecord.overallStatus || '') === 'PASSED'

  return {
    userId: normalizedUser.userId,
    id: normalizedUser.userId,
    fullName: normalizedUser.fullName,
    username: normalizedUser.username,
    email: normalizedUser.email,
    birthday: normalizedUser.birthday,
    section: normalizedUser.section || 'Unassigned',
    accountStatus: normalizedUser.accountStatus,
    role: normalizedUser.role,
    createdAt: normalizedUser.createdAt || '',
    updatedAt: normalizedUser.updatedAt || normalizedUser.createdAt || '',
    currentQuest: currentQuest,
    currentQuestLabel: getCurrentQuestLabel(currentQuest),
    overallStatus: String(progressRecord.overallStatus || 'NOT_STARTED'),
    totalScore: asNumber(scoreRecord.totalScore),
    passed: passed,
    lastUpdated: progressRecord.lastUpdated || scoreRecord.lastUpdated || normalizedUser.createdAt || '',
    completedQuestCount: completedQuests.length,
    completedQuests: completedQuests.map(function (item) {
      return item.title
    }),
    missingQuests: missingQuests.map(function (item) {
      return item.title
    }),
    readyForCertificate: isCertificateReady(progressRecord, scoreRecord),
    questStatuses: questStatuses,
    responseCount: normalizeStoredResponses(responseRows).length
  }
}

function buildStudentDetail(userRecord, progressRecord, scoreRecord, responseRows) {
  var normalizedResponses = normalizeStoredResponses(responseRows)
  var student = buildStudentSnapshot(userRecord, progressRecord, scoreRecord, responseRows)

  return {
    student: student,
    progress: {
      quest1Status: String(progressRecord.quest1Status || 'Locked'),
      quest2Status: String(progressRecord.quest2Status || 'Locked'),
      quest3Status: String(progressRecord.quest3Status || 'Locked'),
      quest4Status: String(progressRecord.quest4Status || 'Locked'),
      quest5Status: String(progressRecord.quest5Status || 'Locked'),
      quest6Status: String(progressRecord.quest6Status || 'Locked'),
      endQuestStatus: String(progressRecord.endQuestStatus || 'Locked'),
      overallStatus: String(progressRecord.overallStatus || 'NOT_STARTED'),
      currentQuest: String(progressRecord.currentQuest || ''),
      currentQuestLabel: getCurrentQuestLabel(progressRecord.currentQuest || ''),
      lastUpdated: progressRecord.lastUpdated || ''
    },
    scores: {
      quest1Score: asNumber(scoreRecord.quest1Score),
      quest2Score: asNumber(scoreRecord.quest2Score),
      quest4Score: asNumber(scoreRecord.quest4Score),
      quest5Score: asNumber(scoreRecord.quest5Score),
      quest6Score: asNumber(scoreRecord.quest6Score),
      totalScore: asNumber(scoreRecord.totalScore),
      passed: String(scoreRecord.passed || 'NO') === 'YES',
      lastUpdated: scoreRecord.lastUpdated || ''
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

function buildQuestStatuses(progressRecord) {
  return QUEST_SEQUENCE.map(function (questId) {
    return {
      questId: questId,
      title: QUEST_CONFIG[questId].title,
      status: String(progressRecord[QUEST_CONFIG[questId].progressField] || 'Locked')
    }
  })
}

function normalizeStoredResponses(responseRows) {
  return (responseRows || []).map(function (row) {
    var parsedRow = parseStoredResponseRow(row)

    return {
      userId: row.userId || '',
      questName: row.questName || '',
      question: parsedRow.question || '',
      answer: toTextValue(row.answer),
      submittedAt: row.submittedAt || ''
    }
  })
}

function parseStoredResponseRow(row) {
  var rawQuestion = toTextValue(row.question)
  var separatorIndex = rawQuestion.indexOf('::')

  if (separatorIndex === -1) {
    return {
      questionKey: '',
      question: rawQuestion
    }
  }

  return {
    questionKey: rawQuestion.slice(0, separatorIndex),
    question: rawQuestion.slice(separatorIndex + 2) || rawQuestion
  }
}

function buildSectionSummary(students) {
  var sections = students.reduce(function (result, student) {
    if (!result[student.section]) {
      result[student.section] = []
    }

    result[student.section].push(student)
    return result
  }, {})

  return Object.keys(sections)
    .sort()
    .map(function (section) {
      var sectionStudents = sections[section]
      return {
        section: section,
        totalStudents: sectionStudents.length,
        passedStudents: sectionStudents.filter(function (student) {
          return student.passed
        }).length,
        inProgressStudents: sectionStudents.filter(function (student) {
          return student.overallStatus === 'IN_PROGRESS'
        }).length,
        averageScore:
          Math.round(
            sectionStudents.reduce(function (sum, student) {
              return sum + asNumber(student.totalScore)
            }, 0) / Math.max(sectionStudents.length, 1)
          ) || 0,
        certificateReady: sectionStudents.filter(function (student) {
          return student.readyForCertificate
        }).length
      }
    })
}

function buildQuestOverview(students) {
  return QUEST_SEQUENCE.map(function (questId) {
    return {
      questId: questId,
      questTitle: QUEST_CONFIG[questId].title,
      completed: students.filter(function (student) {
        return student.questStatuses.some(function (status) {
          return status.questId === questId && status.status === 'Completed'
        })
      }).length,
      inProgress: students.filter(function (student) {
        return student.questStatuses.some(function (status) {
          return status.questId === questId && status.status === 'In Progress'
        })
      }).length
    }
  })
}

function buildRecentActivity(students) {
  var studentIndex = indexRecordsByField(students, 'userId')
  var activityRows = getSheetRecords(SHEETS.activityLogs, HEADERS.activityLogs)
    .filter(function (row) {
      return studentIndex[row.userId]
    })
    .sort(function (left, right) {
      return String(right.createdAt || '').localeCompare(String(left.createdAt || ''))
    })
    .slice(0, 8)

  if (activityRows.length) {
    return activityRows.map(function (row) {
      return {
        studentId: row.userId,
        fullName: row.fullName,
        section: studentIndex[row.userId] ? studentIndex[row.userId].section : '',
        action: row.details || row.action,
        target: row.target,
        createdAt: row.createdAt
      }
    })
  }

  return students
    .slice()
    .sort(function (left, right) {
      return String(right.lastUpdated || '').localeCompare(String(left.lastUpdated || ''))
    })
    .slice(0, 8)
    .map(function (student) {
      return {
        studentId: student.userId,
        fullName: student.fullName,
        section: student.section,
        action: student.passed
          ? 'Finished the learning quest'
          : 'Working on ' + student.currentQuestLabel,
        target: student.currentQuestLabel,
        createdAt: student.lastUpdated
      }
    })
}

function buildAdminActivityLogs() {
  var students = buildAllStudentSnapshots()
  var studentIndex = indexRecordsByField(students, 'userId')

  return getSheetRecords(SHEETS.activityLogs, HEADERS.activityLogs)
    .filter(function (row) {
      return studentIndex[row.userId]
    })
    .map(function (row) {
      var student = studentIndex[row.userId] || {}

      return {
        logId: row.logId || '',
        studentId: row.userId || '',
        fullName: row.fullName || student.fullName || '',
        username: student.username || '',
        email: student.email || '',
        section: student.section || '',
        action: toTextValue(row.action),
        target: toTextValue(row.target),
        details: toTextValue(row.details),
        createdAt: row.createdAt || ''
      }
    })
    .sort(function (left, right) {
      return String(right.createdAt || '').localeCompare(String(left.createdAt || ''))
    })
}

function buildStudentSubmissionRecords() {
  return buildStudentDataset()
    .reduce(function (result, record) {
      return result.concat(buildSubmissionRecordsForStudent(record))
    }, [])
    .sort(function (left, right) {
      if (String(left.studentName || '') !== String(right.studentName || '')) {
        return String(left.studentName || '').localeCompare(String(right.studentName || ''))
      }

      return asNumber(left.questOrder) - asNumber(right.questOrder)
    })
}

function buildSubmissionRecordsForStudent(record) {
  var student = buildStudentSnapshot(record.user, record.progress, record.scores, record.responses)
  var responseSummaryIndex = buildQuestResponseSummaryIndex(record.responses)
  var rows = []
  var coveredQuestIds = {}

  QUEST_SEQUENCE.forEach(function (questId, index) {
    var questConfig = QUEST_CONFIG[questId]
    var questSummary = responseSummaryIndex[questId] || null
    var questStatus = toTextValue(record.progress[questConfig.progressField] || '')
    var rawScoreValue = questConfig.scoreField ? record.scores[questConfig.scoreField] : ''
    var scoreValue = questConfig.scoreField ? asNumber(rawScoreValue) : ''
    var hasScore = questConfig.scoreField ? toTextValue(rawScoreValue).trim() !== '' && scoreValue > 0 : false
    var hasMeaningfulStatus = questStatus === 'In Progress' || questStatus === 'Completed'
    var hasRow =
      Boolean(questSummary) ||
      hasMeaningfulStatus ||
      hasScore

    coveredQuestIds[questId] = true

    if (!hasRow) {
      return
    }

    rows.push({
      studentId: student.userId,
      studentName: student.fullName,
      studentEmail: student.email,
      studentUsername: student.username,
      section: student.section,
      accountStatus: student.accountStatus,
      questId: questId,
      questTitle: questConfig.title,
      questOrder: index + 1,
      submissionStatus: resolveSubmissionStatus(questStatus, questSummary),
      completionState: resolveCompletionState(questStatus),
      score: hasScore ? scoreValue : '',
      passed: resolveQuestPassedValue(questId, questStatus, scoreValue, student.passed),
      responseCount: questSummary ? questSummary.responseCount : 0,
      submittedAt: questSummary ? questSummary.submittedAt : '',
      lastUpdated: student.lastUpdated || '',
      attempts: ''
    })
  })

  Object.keys(responseSummaryIndex).forEach(function (questKey) {
    if (coveredQuestIds[questKey]) {
      return
    }

    var questSummary = responseSummaryIndex[questKey]

    rows.push({
      studentId: student.userId,
      studentName: student.fullName,
      studentEmail: student.email,
      studentUsername: student.username,
      section: student.section,
      accountStatus: student.accountStatus,
      questId: questSummary.questId,
      questTitle: questSummary.questTitle,
      questOrder: QUEST_SEQUENCE.length + 1,
      submissionStatus: 'Submitted',
      completionState: 'Recorded',
      score: '',
      passed: '',
      responseCount: questSummary.responseCount,
      submittedAt: questSummary.submittedAt,
      lastUpdated: student.lastUpdated || '',
      attempts: ''
    })
  })

  return rows
}

function buildQuestResponseSummaryIndex(responseRows) {
  return normalizeStoredResponses(responseRows).reduce(function (result, row) {
    var questInfo = resolveQuestIdentity(row.questName)
    var key = questInfo.questId

    if (!result[key]) {
      result[key] = {
        questId: questInfo.questId,
        questTitle: questInfo.questTitle,
        responseCount: 0,
        submittedAt: ''
      }
    }

    result[key].responseCount += 1

    if (String(row.submittedAt || '').localeCompare(String(result[key].submittedAt || '')) > 0) {
      result[key].submittedAt = row.submittedAt || ''
    }

    return result
  }, {})
}

function resolveQuestIdentity(questName) {
  var rawQuestName = toTextValue(questName).trim()

  if (QUEST_CONFIG[rawQuestName]) {
    return {
      questId: rawQuestName,
      questTitle: QUEST_CONFIG[rawQuestName].title
    }
  }

  var resolvedQuestId = resolveQuestId(rawQuestName)

  if (resolvedQuestId) {
    return {
      questId: resolvedQuestId,
      questTitle: QUEST_CONFIG[resolvedQuestId].title
    }
  }

  return {
    questId: rawQuestName || 'unknown-quest',
    questTitle: rawQuestName || 'Unknown Quest'
  }
}

function resolveSubmissionStatus(questStatus, questSummary) {
  if (questSummary && questSummary.responseCount > 0) {
    return 'Submitted'
  }

  if (questStatus === 'Completed') {
    return 'Completed'
  }

  if (questStatus === 'In Progress') {
    return 'In Progress'
  }

  if (questStatus === 'Unlocked') {
    return 'Ready'
  }

  return 'Not Started'
}

function resolveCompletionState(questStatus) {
  if (questStatus === 'Completed') {
    return 'Completed'
  }

  if (questStatus === 'In Progress') {
    return 'In Progress'
  }

  if (questStatus === 'Unlocked') {
    return 'Available'
  }

  return 'Locked'
}

function resolveQuestPassedValue(questId, questStatus, scoreValue, studentPassed) {
  if (questId === 'quest-5') {
    return scoreValue === '' ? '' : scoreValue >= QUEST_SIX_PASS_SCORE ? 'Yes' : 'No'
  }

  if (questId === 'end-quest') {
    return studentPassed ? 'Yes' : 'No'
  }

  if (questStatus === 'Completed') {
    return 'Yes'
  }

  if (!questStatus) {
    return ''
  }

  return 'No'
}

function buildAdminSummary(students) {
  var questOverview = buildQuestOverview(students)
  var sortedByCompletion = questOverview
    .slice()
    .sort(function (left, right) {
      return right.completed - left.completed
    })

  return {
    totalStudents: students.length,
    activeStudents: students.filter(function (student) {
      return student.accountStatus !== 'BANNED'
    }).length,
    bannedStudents: students.filter(function (student) {
      return student.accountStatus === 'BANNED'
    }).length,
    passedStudents: students.filter(function (student) {
      return student.passed
    }).length,
    inProgressStudents: students.filter(function (student) {
      return student.overallStatus === 'IN_PROGRESS'
    }).length,
    averageTotalScore:
      Math.round(
        students.reduce(function (sum, student) {
          return sum + asNumber(student.totalScore)
        }, 0) / Math.max(students.length, 1)
      ) || 0,
    mostCompletedQuest: sortedByCompletion[0] || null,
    leastCompletedQuest: sortedByCompletion[sortedByCompletion.length - 1] || null,
    endQuestCompletedStudents: students.filter(function (student) {
      return student.questStatuses.some(function (status) {
        return status.questId === 'end-quest' && status.status === 'Completed'
      })
    }).length,
    questOverview: questOverview,
    recentActivity: buildRecentActivity(students),
    sectionSummary: buildSectionSummary(students)
  }
}

function applyStudentFilters(students, filters) {
  var search = String(filters.search || '').trim().toLowerCase()
  var section = String(filters.section || '').trim().toLowerCase()
  var accountStatus = String(filters.accountStatus || '').trim().toLowerCase()
  var status = String(filters.status || '').trim().toLowerCase()
  var passed = String(filters.passed || '').trim().toLowerCase()
  var currentQuest = String(filters.currentQuest || '').trim().toLowerCase()

  return students.filter(function (student) {
    if (
      search &&
      [student.fullName, student.username, student.email, student.section]
        .join(' ')
        .toLowerCase()
        .indexOf(search) === -1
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

function sortStudents(students, sortBy, sortDirection) {
  var modifier = String(sortDirection || 'asc').toLowerCase() === 'desc' ? -1 : 1

  return students.slice().sort(function (left, right) {
    switch (String(sortBy || 'name')) {
      case 'section':
        return left.section.localeCompare(right.section) * modifier
      case 'score':
        return (asNumber(left.totalScore) - asNumber(right.totalScore)) * modifier
      case 'updated':
        return String(left.lastUpdated || '').localeCompare(String(right.lastUpdated || '')) * modifier
      case 'status':
        return String(left.overallStatus || '').localeCompare(String(right.overallStatus || '')) * modifier
      default:
        return left.fullName.localeCompare(right.fullName) * modifier
    }
  })
}

function buildLeaderboard(students, params) {
  var section = String(params.section || '').trim().toLowerCase()
  var top = String(params.top || 'all').trim().toLowerCase()
  var passedOnly =
    params.passedOnly === true ||
    String(params.passedOnly || '').trim().toLowerCase() === 'true'

  var entries = students.slice()

  if (section) {
    entries = entries.filter(function (student) {
      return String(student.section || '').trim().toLowerCase() === section
    })
  }

  if (passedOnly) {
    entries = entries.filter(function (student) {
      return student.passed
    })
  }

  entries.sort(function (left, right) {
    if (Boolean(right.passed) !== Boolean(left.passed)) {
      return Number(Boolean(right.passed)) - Number(Boolean(left.passed))
    }

    if (asNumber(right.totalScore) !== asNumber(left.totalScore)) {
      return asNumber(right.totalScore) - asNumber(left.totalScore)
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

  return entries.map(function (student, index) {
    var result = shallowClone(student)
    result.rank = index + 1
    return result
  })
}

function getOrCreateUserState(userId) {
  return {
    progress: getOrCreateProgressRecord(userId),
    scores: getOrCreateScoreRecord(userId),
    responses: getResponsesByUserId(userId)
  }
}

function getOrCreateProgressRecord(userId) {
  var record = findRecordByField(SHEETS.progress, HEADERS.progress, 'userId', userId)

  if (record) {
    return record
  }

  var defaultRecord = buildDefaultProgressRow(userId)
  upsertByField(SHEETS.progress, HEADERS.progress, 'userId', userId, defaultRecord)
  return defaultRecord
}

function getOrCreateScoreRecord(userId) {
  var record = findRecordByField(SHEETS.scores, HEADERS.scores, 'userId', userId)

  if (record) {
    return record
  }

  var defaultRecord = buildDefaultScoreRow(userId)
  upsertByField(SHEETS.scores, HEADERS.scores, 'userId', userId, defaultRecord)
  return defaultRecord
}

function getResponsesByUserId(userId) {
  return getSheetRecords(SHEETS.responses, HEADERS.responses).filter(function (record) {
    return String(record.userId || '') === String(userId)
  })
}

function resolveUserRecord(payload) {
  var userId = String(payload.userId || '').trim()
  var email = normalizeEmail(payload.email)

  if (userId) {
    return findRecordByField(SHEETS.users, HEADERS.users, 'userId', userId)
  }

  if (email) {
    return findUserByEmail(email)
  }

  return null
}

function requireAdminUser(payload) {
  var candidate = resolveUserRecord({
    userId: payload.requestingUserId,
    email: payload.requestingEmail
  })

  if (!candidate || !isAdminRole(candidate.role)) {
    throw new Error('Teacher or admin access is required.')
  }

  return candidate
}

// ===== NEW FUNCTIONS FOR ONE-ROW-PER-STUDENT MODEL =====

function findStudentById(userId) {
  return findRecordByField(SHEETS.users, HEADERS.users, 'userId', userId)
}

function findStudentByEmail(email) {
  return findUserByEmail(normalizeEmail(email))
}

function initializeStudentRecord(user) {
  var userId = String(user.userId || user.id || '').trim()

  if (!userId) {
    throw new Error('userId is required.')
  }

  var progressRecord = getOrCreateProgressRecord(userId)
  var scoreRecord = getOrCreateScoreRecord(userId)

  return {
    success: true,
    initialized: true,
    progress: progressRecord,
    scores: scoreRecord,
    message: 'Student record initialized.'
  }
}

function ensureDemoStudent(payload) {
  return withDocumentLock(function () {
    var userId = String(payload.userId || '').trim()

    if (!userId || userId.indexOf('demo-') !== 0) {
      throw new Error('A valid demo userId is required.')
    }

    var existingUser = findStudentById(userId)
    if (existingUser) {
      return {
        success: true,
        exists: true,
        user: buildUserResponse(existingUser),
        message: 'Demo user already exists.'
      }
    }

    var fullName = String(payload.fullName || 'Demo User').trim() || 'Demo User'
    var username = normalizeUsername(payload.username || 'demo') || 'demo'
    var email = normalizeEmail(payload.email || userId + '@demo.local')
    var birthday = String(payload.birthday || '').trim()
    var password = String(payload.password || payload.passwordHash || '').trim()
    var section = String(payload.section || 'demo').trim() || 'demo'
    var accountStatus = normalizeAccountStatus(payload.accountStatus || 'ACTIVE')
    var createdAt = new Date().toISOString()
    var userRecord = {
      userId: userId,
      fullName: fullName,
      username: username,
      email: email,
      birthday: birthday,
      password: password,
      section: section,
      role: STUDENT_ROLE,
      accountStatus: accountStatus,
      createdAt: createdAt,
      updatedAt: createdAt
    }

    appendRecord(SHEETS.users, HEADERS.users, userRecord)
    logActivity('demo_student_created', userId, fullName, 'Users', 'Demo student account created.')

    return {
      success: true,
      exists: false,
      created: true,
      user: buildUserResponse(userRecord),
      updatedAt: createdAt
    }
  })
}

function createStudentRecord(payload) {
  return withDocumentLock(function() {
    var userId = String(payload.userId || '').trim()

    if (!userId) {
      throw new Error('userId is required.')
    }

    var user = findStudentById(userId)
    if (!user) {
      throw new Error('User record not found.')
    }

    var result = initializeStudentRecord(user)

    logStudentActivity(userId, 'record_initialized', 'Student Setup', 'Student record initialized.')

    return result
  })
}

function getAllStudentProgress(options) {
  options = options || {}
  var progressSheet = getSheet(SHEETS.progress)
  var progressData = getSheetValues(progressSheet)
  var scoresSheet = getSheet(SHEETS.scores)
  var scoresData = getSheetValues(scoresSheet)
  var usersSheet = getSheet(SHEETS.users)
  var usersData = getSheetValues(usersSheet)

  var students = []
  var seenUserIds = {}

  if (progressData.length <= 1) {
    return students
  }

  for (var i = 1; i < progressData.length; i++) {
    var progressRow = progressData[i]
    var userId = String(progressRow[0] || '').trim()

    if (!userId || seenUserIds[userId]) {
      continue
    }
    seenUserIds[userId] = true

    var user = null
    for (var u = 1; u < usersData.length; u++) {
      if (String(usersData[u][0] || '').trim() === userId) {
        user = usersData[u]
        break
      }
    }

    if (!user) {
      continue
    }

    var scoresRow = null
    for (var s = 1; s < scoresData.length; s++) {
      if (String(scoresData[s][0] || '').trim() === userId) {
        scoresRow = scoresData[s]
        break
      }
    }

    var student = {
      userId: userId,
      fullName: user[1] || '',
      username: user[2] || '',
      email: user[3] || '',
      section: user[6] || '',
      grade: user[6] || '',
      currentQuest: progressRow[9] || 'quest-1',
      score: scoresRow ? (scoresRow[6] || 0) : 0,
      lastUpdated: progressRow[10] || '',
      createdAt: user[9] || '',
      accountStatus: user[8] || 'ACTIVE'
    }

    students.push(student)
  }

  return students
}

// ===== END NEW FUNCTIONS =====

function isSheetSetupWarm() {
  if (sheetsEnsuredInExecution) {
    return true
  }

  try {
    var cache = CacheService.getDocumentCache()
    return cache && cache.get(SHEET_SETUP_CACHE_KEY) === '1'
  } catch (error) {
    return false
  }
}

function markSheetSetupWarm() {
  sheetsEnsuredInExecution = true

  try {
    var cache = CacheService.getDocumentCache()

    if (cache) {
      cache.put(SHEET_SETUP_CACHE_KEY, '1', SHEET_SETUP_CACHE_TTL_SECONDS)
    }
  } catch (error) {
    // Ignore cache write failures.
  }
}

function ensureSheets() {
  if (isSheetSetupWarm()) {
    return
  }

  ensureSheet(SHEETS.users, HEADERS.users)
  ensureUserProfiles()
  ensureSheet(SHEETS.progress, HEADERS.progress)
  ensureSheet(SHEETS.scores, HEADERS.scores)
  ensureSheet(SHEETS.responses, HEADERS.responses)
  ensureSheet(SHEETS.activityLogs, HEADERS.activityLogs)
  ensureSheet(SHEETS.questContent, HEADERS.questContent)
  markSheetSetupWarm()
}

function ensureUserProfiles() {
  var users = getSheetRecords(SHEETS.users, HEADERS.users)

  if (!users.length) {
    return
  }

  var reservedUsernames = {}
  var changed = false

  users.forEach(function (user) {
    var username = ensureUniqueUsername(buildUsernameBase(user) || 'student', reservedUsernames)

    if (String(user.username || '') !== username) {
      user.username = username
      changed = true
    }

    if (user.birthday === undefined || user.birthday === null) {
      user.birthday = ''
      changed = true
    }

    if (user.accountStatus === undefined || user.accountStatus === null || user.accountStatus === '') {
      user.accountStatus = 'ACTIVE'
      changed = true
    }

    if (user.updatedAt === undefined || user.updatedAt === null || user.updatedAt === '') {
      user.updatedAt = user.createdAt || new Date().toISOString()
      changed = true
    }
  })

  if (!changed) {
    return
  }

  var rows = users.map(function (user) {
    return HEADERS.users.map(function (header) {
      return user[header] !== undefined ? user[header] : ''
    })
  })
  var sheet = getSheet(SHEETS.users)
  var existingRowCount = Math.max(sheet.getLastRow() - 1, 0)

  if (existingRowCount > 0) {
    sheet.getRange(2, 1, existingRowCount, HEADERS.users.length).clearContent()
  }

  if (rows.length) {
    sheet.getRange(2, 1, rows.length, HEADERS.users.length).setValues(rows)
  }
}

function ensureSheet(sheetName, headers) {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
  var sheet = spreadsheet.getSheetByName(sheetName)

  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName)
  }

  var values = getSheetValues(sheet)

  if (!values.length) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers])
    sheet.setFrozenRows(1)
    return
  }

  var currentHeaders = values[0].map(function (header) {
    return String(header || '').trim()
  })
  var expectedHeaders = headers.join('|')
  var currentHeaderText = currentHeaders.join('|')

  if (expectedHeaders === currentHeaderText) {
    sheet.setFrozenRows(1)
    return
  }

  var existingRecords = values.slice(1).filter(rowHasValues).map(function (row) {
    return currentHeaders.reduce(function (record, header, index) {
      if (header) {
        record[header] = row[index]
      }
      return record
    }, {})
  })

  sheet.clearContents()
  sheet.getRange(1, 1, 1, headers.length).setValues([headers])
  sheet.setFrozenRows(1)

  if (!existingRecords.length) {
    return
  }

  var migratedRows = existingRecords.map(function (record) {
    return headers.map(function (header) {
      if (record[header] !== undefined) {
        return record[header]
      }

      if (sheetName === SHEETS.users && header === 'role') {
        return STUDENT_ROLE
      }

      return ''
    })
  })

  sheet.getRange(2, 1, migratedRows.length, headers.length).setValues(migratedRows)
}

function findUserByEmail(email) {
  return findRecordByField(SHEETS.users, HEADERS.users, 'email', normalizeEmail(email))
}

function findUserByUsername(username) {
  return findRecordByField(SHEETS.users, HEADERS.users, 'username', normalizeUsername(username))
}

function findRecordByField(sheetName, headers, fieldName, fieldValue) {
  var records = getSheetRecords(sheetName, headers)

  return (
    records.find(function (record) {
      return String(record[fieldName] || '') === String(fieldValue || '')
    }) || null
  )
}

function getSheetRecords(sheetName, headers) {
  var values = getSheetValues(getSheet(sheetName))

  if (values.length <= 1) {
    return []
  }

  return values.slice(1).filter(rowHasValues).map(function (row) {
    return headers.reduce(function (record, header, index) {
      record[header] = row[index]
      return record
    }, {})
  })
}

function getQuestContentRecords() {
  return getSheetRecords(SHEETS.questContent, HEADERS.questContent)
    .map(function (row) {
      return {
        questId: toTextValue(row.questId),
        questSlug: toTextValue(row.questSlug),
        sectionName: toTextValue(row.sectionName),
        activityType: toTextValue(row.activityType),
        questionId: toTextValue(row.questionId),
        order: asNumber(row.order),
        questionType: toTextValue(row.questionType),
        question: toTextValue(row.question),
        promptText: toTextValue(row.promptText),
        possibleAnswers: toTextValue(row.possibleAnswers),
        correctAnswer: toTextValue(row.correctAnswer),
        explanation: toTextValue(row.explanation),
        points: asNumber(row.points || 1),
        required: toTextValue(row.required),
        sourceNotes: toTextValue(row.sourceNotes),
        inputMode: toTextValue(row.inputMode),
        answerFormat: toTextValue(row.answerFormat)
      }
    })
    .filter(function (row) {
      return row.questId && row.questionId && row.question
    })
    .sort(function (left, right) {
      if (left.questId !== right.questId) {
        return left.questId.localeCompare(right.questId)
      }

      if (left.order !== right.order) {
        return left.order - right.order
      }

      return left.questionId.localeCompare(right.questionId)
    })
}

function getSheetValues(sheet) {
  if (!sheet) {
    return []
  }

  var lastRow = sheet.getLastRow()
  var lastColumn = sheet.getLastColumn()

  if (!lastRow || !lastColumn) {
    return []
  }

  return sheet.getRange(1, 1, lastRow, lastColumn).getValues()
}

function appendRecord(sheetName, headers, record) {
  var row = headers.map(function (header) {
    return record[header] !== undefined ? record[header] : ''
  })
  getSheet(sheetName).appendRow(row)
}

function upsertByField(sheetName, headers, fieldName, fieldValue, record) {
  var sheet = getSheet(sheetName)
  var values = getSheetValues(sheet)
  var fieldIndex = headers.indexOf(fieldName)
  var rowIndex = -1

  for (var index = 1; index < values.length; index += 1) {
    if (String(values[index][fieldIndex]) === String(fieldValue)) {
      rowIndex = index + 1
      break
    }
  }

  var row = headers.map(function (header) {
    return record[header] !== undefined ? record[header] : ''
  })

  if (rowIndex === -1) {
    sheet.appendRow(row)
  } else {
    sheet.getRange(rowIndex, 1, 1, headers.length).setValues([row])
  }
}

function deleteRecordsByField(sheetName, headers, fieldName, fieldValue) {
  var sheet = getSheet(sheetName)
  var values = getSheetValues(sheet)
  var fieldIndex = headers.indexOf(fieldName)

  for (var index = values.length - 1; index >= 1; index -= 1) {
    if (String(values[index][fieldIndex] || '') === String(fieldValue || '')) {
      sheet.deleteRow(index + 1)
    }
  }
}

function sanitizeRecord(record, headers) {
  return headers.reduce(function (result, header) {
    if (record[header] !== undefined) {
      result[header] = record[header]
    }
    return result
  }, {})
}

function resolveQuestId(questName) {
  var normalizedQuestName = String(questName || '').trim().toLowerCase()

  for (var index = 0; index < QUEST_SEQUENCE.length; index += 1) {
    var questId = QUEST_SEQUENCE[index]

    if (QUEST_CONFIG[questId].title.toLowerCase() === normalizedQuestName) {
      return questId
    }
  }

  return ''
}

function buildUserResponse(userRecord) {
  var normalizedUser = normalizeUserRecord(userRecord)

  return {
    userId: normalizedUser.userId,
    id: normalizedUser.userId,
    fullName: normalizedUser.fullName,
    username: normalizedUser.username,
    email: normalizedUser.email,
    birthday: normalizedUser.birthday,
    section: normalizedUser.section || '',
    accountStatus: normalizedUser.accountStatus,
    role: normalizedUser.role,
    createdAt: normalizedUser.createdAt || '',
    updatedAt: normalizedUser.updatedAt || normalizedUser.createdAt || ''
  }
}

function normalizeUserRecord(userRecord) {
  return {
    userId: userRecord.userId,
    fullName: userRecord.fullName || '',
    username: normalizeUsername(userRecord.username) || buildUsernameBase(userRecord) || 'student',
    email: normalizeEmail(userRecord.email),
    birthday: userRecord.birthday || '',
    section: userRecord.section || '',
    accountStatus: normalizeAccountStatus(userRecord.accountStatus),
    role: normalizeRole(userRecord.role),
    createdAt: userRecord.createdAt || '',
    updatedAt: userRecord.updatedAt || userRecord.createdAt || ''
  }
}

function normalizeRole(role) {
  var normalized = String(role || STUDENT_ROLE).trim().toLowerCase()
  return ADMIN_ROLES[normalized] ? normalized : STUDENT_ROLE
}

function normalizeAccountStatus(accountStatus) {
  return String(accountStatus || 'ACTIVE').trim().toUpperCase() === 'BANNED' ? 'BANNED' : 'ACTIVE'
}

function isAdminRole(role) {
  return Boolean(ADMIN_ROLES[normalizeRole(role)])
}

function getCurrentQuestLabel(currentQuest) {
  var value = String(currentQuest || '').trim()

  if (!value) {
    return 'Quest 1'
  }

  if (value === 'summary') {
    return 'Summary'
  }

  return QUEST_CONFIG[value] ? QUEST_CONFIG[value].title : value
}

function findCurrentQuestFromProgress(progressRecord) {
  for (var index = 0; index < QUEST_SEQUENCE.length; index += 1) {
    var questId = QUEST_SEQUENCE[index]
    var status = String(progressRecord[QUEST_CONFIG[questId].progressField] || 'Locked')

    if (status !== 'Completed') {
      return questId
    }
  }

  return String(progressRecord.overallStatus || '') === 'PASSED' ? 'summary' : 'end-quest'
}

function isCertificateReady(progressRecord, scoreRecord) {
  var requiredCompleted = QUEST_SEQUENCE.every(function (questId) {
    return String(progressRecord[QUEST_CONFIG[questId].progressField] || '') === 'Completed'
  })

  return (
    requiredCompleted &&
    String(progressRecord.overallStatus || '') === 'PASSED' &&
    String(scoreRecord.passed || 'NO') === 'YES'
  )
}

function indexRecordsByField(records, fieldName) {
  return records.reduce(function (result, record) {
    result[String(record[fieldName] || '')] = record
    return result
  }, {})
}

function groupRecordsByField(records, fieldName) {
  return records.reduce(function (result, record) {
    var key = String(record[fieldName] || '')

    if (!result[key]) {
      result[key] = []
    }

    result[key].push(record)
    return result
  }, {})
}

function rowHasValues(row) {
  for (var index = 0; index < row.length; index += 1) {
    if (String(row[index] || '').trim() !== '') {
      return true
    }
  }

  return false
}

function shallowClone(record) {
  var result = {}

  Object.keys(record || {}).forEach(function (key) {
    result[key] = record[key]
  })

  return result
}

function logStudentActivity(userId, action, target, details) {
  var userRecord = findRecordByField(SHEETS.users, HEADERS.users, 'userId', userId)

  if (!userRecord) {
    return
  }

  logActivity(action, userId, userRecord.fullName, target, details)
}

function logActivity(action, userId, fullName, target, details) {
  appendRecord(SHEETS.activityLogs, HEADERS.activityLogs, {
    logId: Utilities.getUuid(),
    userId: userId || '',
    fullName: fullName || '',
    action: action || '',
    target: target || '',
    details: details || '',
    createdAt: new Date().toISOString()
  })
}

function createExampleTeacherAccount() {
  ensureSheets()

  var existingTeacher = findUserByEmail(DEMO_TEACHER_ACCOUNT.email)

  if (existingTeacher) {
    return buildUserResponse(existingTeacher)
  }

  var userId = Utilities.getUuid()
  var createdAt = new Date().toISOString()
  var teacherRecord = {
    userId: userId,
    fullName: DEMO_TEACHER_ACCOUNT.fullName,
    username: DEMO_TEACHER_ACCOUNT.username,
    email: DEMO_TEACHER_ACCOUNT.email,
    birthday: DEMO_TEACHER_ACCOUNT.birthday,
    password: DEMO_TEACHER_ACCOUNT.password,
    section: DEMO_TEACHER_ACCOUNT.section,
    role: DEMO_TEACHER_ACCOUNT.role,
    accountStatus: DEMO_TEACHER_ACCOUNT.accountStatus,
    createdAt: createdAt,
    updatedAt: createdAt
  }

  appendRecord(SHEETS.users, HEADERS.users, teacherRecord)
  logActivity(
    'teacher_seeded',
    userId,
    teacherRecord.fullName,
    teacherRecord.email,
    'Example teacher account created from Apps Script.'
  )

  return buildUserResponse(teacherRecord)
}

function withDocumentLock(callback) {
  var lock = LockService.getDocumentLock()
  lock.waitLock(30000)

  try {
    return callback()
  } finally {
    lock.releaseLock()
  }
}

function getSheet(name) {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name)
}

function parseRequestBody(e) {
  var body = e && e.postData && e.postData.contents ? e.postData.contents : '{}'
  return JSON.parse(body)
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

function normalizeUsername(username) {
  return String(username || '')
    .trim()
    .toLowerCase()
}

function buildUsernameBase(userRecord) {
  var explicitUsername = normalizeUsername(userRecord.username)

  if (explicitUsername) {
    return explicitUsername
  }

  var emailBase = normalizeEmail(userRecord.email).split('@')[0]

  if (emailBase) {
    return emailBase.replace(/[^a-z0-9._-]+/g, '')
  }

  return String(userRecord.fullName || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '')
}

function ensureUniqueUsername(baseUsername, reservedUsernames) {
  var fallbackBase = String(baseUsername || 'student').trim() || 'student'
  var candidate = fallbackBase
  var counter = 1

  while (reservedUsernames[candidate]) {
    candidate = fallbackBase + counter
    counter += 1
  }

  reservedUsernames[candidate] = true
  return candidate
}

function asNumber(value) {
  var parsed = Number(value)
  return isFinite(parsed) ? parsed : 0
}

function toTextValue(value) {
  return value === undefined || value === null ? '' : String(value)
}

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON
  )
}
