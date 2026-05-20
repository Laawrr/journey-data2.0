import { defineStore } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { getUserProgress, syncUserJourney } from '@/services/api/progressApi'
import { getFinalSummary } from '@/services/api/summaryApi'
import { isBackendConfigured } from '@/services/api/client'
import { isDemoSessionUser } from '@/services/demoAuth'
import {
  getQuestThreeCurrentSceneOrder,
  getQuestThreeReadCount,
  QUEST_THREE_SCENE_TOTAL
} from '@/data/questThreeRouteMap'
import {
  ensureQuestContentLoaded,
  getAllQuestContentDefinitions,
  getQuestContentDefinition,
  SHEET_BACKED_QUEST_IDS
} from '@/services/questContent'
import { clearSessionCache, loadProgressSnapshot, saveProgressSnapshot } from '@/services/sessionCache'
import { loadProgressRecord } from '@/services/offline/progressRepository'
import {
  clearOutboxEntry,
  loadOutboxEntry,
  markOutboxFailed,
  markOutboxInFlight,
  transitionOutboxInFlightToPending,
  upsertOutboxEntry
} from '@/services/offline/outboxRepository'
import { clearOfflineDataForUserId } from '@/services/offline/lifecycle'
import { MAIN_QUESTS, QUESTS, getQuestMetaById } from '@/services/questManifest'
import { canBypassModuleLocks } from '@/services/roles'

const GRADED_QUEST_MAP = {
  'quest-1': 'quest1Score',
  'quest-2': 'quest2Score',
  'quest-4': 'quest4Score',
  'quest-5': 'quest6Score',
  'quest-6': 'quest5Score'
}

/** Debounced autosync after checkpoints / attempts (avoid hammering Apps Script). */
const QUEST_AUTOSAVE_DEBOUNCE_MS = 1400
let loadUserProgressPromise = null
let loadUserProgressKey = ''
let syncProgressPromise = null
let scheduledSyncTimer = null
let progressMutationVersion = 0

function generateOutboxLockToken() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `olt-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function normalizeQuestIdList(ids) {
  if (!Array.isArray(ids)) {
    return []
  }
  return [...new Set(ids.map((item) => String(item || '').trim()).filter(Boolean))]
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function hasStartedQuestRecord(record = {}) {
  return Boolean(
    record?.started ||
      record?.completed ||
      record?.passed ||
      Number(record?.attempts || 0) > 0 ||
      hasAnswerValue(record?.answer)
  )
}

function buildQuestState() {
  return QUESTS.reduce((result, quest) => {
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
}

function buildJourneySummary(progress) {
  const completedStages = QUESTS.filter((quest) => progress?.quests?.[quest.id]?.completed).length
  const passedMainQuests = MAIN_QUESTS.filter((quest) => progress?.quests?.[quest.id]?.passed).length

  return {
    completedStages,
    totalStages: QUESTS.length,
    passedMainQuests,
    totalMainQuests: MAIN_QUESTS.length,
    progressPercent: Math.round((completedStages / QUESTS.length) * 100),
    mainQuestPercent: Math.round((passedMainQuests / MAIN_QUESTS.length) * 100)
  }
}

function buildScoreState(progress) {
  const scores = Object.entries(GRADED_QUEST_MAP).reduce((result, [questId, scoreKey]) => {
    const gradingResult =
      progress?.quests?.[questId]?.answer?.assessmentResult ||
      progress?.quests?.[questId]?.answer?.gradingResult ||
      null
    const savedScore = Number(gradingResult?.scorePercent)
    result[scoreKey] = Number.isFinite(savedScore)
      ? savedScore
      : progress?.quests?.[questId]?.passed
        ? 100
        : 0
    return result
  }, {})

  const gradedScoreValues = Object.values(scores)
  const totalScore = gradedScoreValues.length
    ? Math.round(gradedScoreValues.reduce((sum, score) => sum + score, 0) / gradedScoreValues.length)
    : 0

  return {
    ...scores,
    totalScore,
    passed: progress?.overallStatus === 'PASSED',
    lastUpdated: progress?.lastUpdatedAt || ''
  }
}

function buildDefaultProgress() {
  const quests = buildQuestState()
  const baseProgress = {
    quests,
    overallStatus: 'NOT_STARTED',
    completedAt: '',
    lastUpdatedAt: ''
  }

  const summary = buildJourneySummary(baseProgress)

  return {
    ...baseProgress,
    journeySummary: summary,
    scores: buildScoreState(baseProgress),
    finalResult: {
      status: 'NOT_PASSED',
      awardedAt: '',
      summary
    }
  }
}

function hasCompletedIntro(progress = null) {
  if (!progress?.quests) {
    return false
  }

  if (progress.overallStatus && progress.overallStatus !== 'NOT_STARTED') {
    return true
  }

  return Object.values(progress.quests).some((record) => hasStartedQuestRecord(record))
}

/** True when restored or login-applied state is safe to treat as authoritative local (not a fresh Pinia default). */
function hasValidLocalProgressSnapshot(progress, introCompleted, lastSyncedAt) {
  return (
    hasCompletedIntro(progress) ||
    Boolean(introCompleted) ||
    Boolean(String(lastSyncedAt || '').trim())
  )
}


function cloneDefaultProgress() {
  return JSON.parse(JSON.stringify(buildDefaultProgress()))
}

function hasAnswerValue(value) {
  if (Array.isArray(value)) {
    return value.length > 0
  }

  if (value && typeof value === 'object') {
    return Object.keys(value).length > 0
  }

  return String(value || '').trim().length > 0
}

function countAnsweredFields(quest, answer) {
  const questions = getQuestContentDefinition(quest?.id)?.questions || []

  if (!questions.length || !answer || typeof answer !== 'object' || Array.isArray(answer)) {
    return hasAnswerValue(answer) ? 1 : 0
  }

  return questions.reduce(
    (count, question) => (hasAnswerValue(answer[question.key]) ? count + 1 : count),
    0
  )
}

function clampPercent(value) {
  const parsedValue = Number(value || 0)

  if (!Number.isFinite(parsedValue)) {
    return 0
  }

  return Math.min(100, Math.max(0, Math.round(parsedValue)))
}

function getQuestFieldCompletionRatio(quest, answer) {
  const totalFields = getQuestContentDefinition(quest?.id)?.questions?.length || 0

  if (!totalFields) {
    return 0
  }

  return Math.min(1, Math.max(0, countAnsweredFields(quest, answer) / totalFields))
}

function getQuestThreeCompletionRatio(answer = {}, isCompleted = false) {
  if (isCompleted) {
    return 1
  }

  const totalScenes = QUEST_THREE_SCENE_TOTAL || 1
  const readCount = getQuestThreeReadCount(answer, false)
  const currentScene = getQuestThreeCurrentSceneOrder(answer, false)
  const inProgressSceneWeight = currentScene > readCount ? 0.5 : 0

  return Math.min(0.99, Math.max(0, (readCount + inProgressSceneWeight) / totalScenes))
}

function sanitizeQuestRecord(quest, record = {}, overallStatus = 'NOT_STARTED') {
  if (!quest || !record) {
    return record
  }

  const nextRecord = {
    ...record
  }

  nextRecord.started = Boolean(
    nextRecord.started ||
      nextRecord.completed ||
      nextRecord.passed ||
      Number(nextRecord.attempts || 0) > 0 ||
      hasAnswerValue(nextRecord.answer)
  )

  if (quest.type === 'ending') {
    const journeyPassed = overallStatus === 'PASSED'
    nextRecord.completed = journeyPassed
    nextRecord.passed = journeyPassed
    return nextRecord
  }

  if (quest.id === 'quest-3') {
    const persistedComplete = Boolean(nextRecord.completed || nextRecord.passed)
    const flowComplete =
      getQuestThreeReadCount(nextRecord.answer, false) >= QUEST_THREE_SCENE_TOTAL ||
      Boolean(nextRecord.answer?.lessonRead)
    const shouldComplete = persistedComplete || flowComplete

    nextRecord.completed = shouldComplete
    nextRecord.passed = shouldComplete

    if (shouldComplete) {
      const existingAnswer =
        nextRecord.answer && typeof nextRecord.answer === 'object' && !Array.isArray(nextRecord.answer)
          ? nextRecord.answer
          : {}
      nextRecord.answer = {
        ...existingAnswer,
        currentScene: QUEST_THREE_SCENE_TOTAL,
        scenesRead: QUEST_THREE_SCENE_TOTAL,
        lessonRead: true,
        finalHall: existingAnswer.finalHall || 'The Chamber of the Mode'
      }
    }

    return nextRecord
  }

  if (['form', 'assessment'].includes(quest.task?.mode)) {
    nextRecord.passed = Boolean(nextRecord.passed)
    nextRecord.completed = nextRecord.passed
    return nextRecord
  }

  return nextRecord
}

function buildQuestProgressValue(quest, record, context = {}) {
  if (!quest || !record) {
    return 0
  }

  if (record.completed || record.passed) {
    return 100
  }

  if (quest.type === 'ending') {
    if (!context.isEndQuestUnlocked || !record.started) {
      return 0
    }

    const journeyRatio = context.totalStages
      ? Number(context.completedStages || 0) / Number(context.totalStages)
      : 0

    return clampPercent(Math.min(99, journeyRatio * 100))
  }

  if (!record.started) {
    return 0
  }

  if (quest.id === 'quest-3') {
    return clampPercent(getQuestThreeCompletionRatio(record.answer, false) * 100)
  }

  return clampPercent(Math.min(90, getQuestFieldCompletionRatio(quest, record.answer) * 90))
}

function resolveIdentity(input, fallbackUser = null) {
  if (input && typeof input === 'object') {
    return {
      userId: input.userId || input.id || '',
      email: input.email || ''
    }
  }

  if (typeof input === 'string') {
    return {
      userId: fallbackUser?.userId || fallbackUser?.id || '',
      email: input
    }
  }

  return {
    userId: fallbackUser?.userId || fallbackUser?.id || '',
    email: fallbackUser?.email || ''
  }
}

function buildIdentityKey(identity = {}) {
  return [String(identity.userId || '').trim(), String(identity.email || '').trim().toLowerCase()].join('|')
}

function hasResponseRowsToSync(record = {}) {
  if (!record?.completed) {
    return false
  }

  if (typeof record.answer !== 'object' || Array.isArray(record.answer) || !record.answer) {
    return hasAnswerValue(record.answer)
  }

  return Object.entries(record.answer).some(
    ([key, value]) => !['assessmentResult', 'gradingResult'].includes(key) && hasAnswerValue(value)
  )
}

function shouldLoadQuestContentForSync(progress, contentDefinitions = {}, questIds = null) {
  const allowedQuestIds = Array.isArray(questIds)
    ? new Set(questIds.map((item) => String(item || '').trim()).filter(Boolean))
    : null

  return SHEET_BACKED_QUEST_IDS.some((questId) => {
    if (allowedQuestIds && !allowedQuestIds.has(questId)) {
      return false
    }

    const record = progress?.quests?.[questId]

    if (!hasResponseRowsToSync(record)) {
      return false
    }

    return !contentDefinitions?.[questId]?.questions?.length
  })
}

function isGoogleSheetsAvailable() {
  return isBackendConfigured() && (typeof navigator === 'undefined' || navigator.onLine)
}

function isDemoLocalOnlyMode(authStore) {
  // Demo is local-only if it's a demo session AND bypass is NOT active
  return Boolean(!authStore?.isDemoBypassActive && authStore?.isDemoSession)
}

function shouldDemoPersistToDatabase(authStore) {
  if (!authStore?.isDemoSession) {
    return true
  }

  const demoBypassEnabled =
    String(import.meta.env.VITE_DEMO_BYPASS_AUTH).trim().toLowerCase() === 'true'

  if (authStore?.isDemoSession) {
    console.log('[DEMO_PERSIST_DEBUG] shouldDemoPersistToDatabase for demo user:', {
      isDemoSession: authStore.isDemoSession,
      demoBypassEnabled,
      env_var: import.meta.env.VITE_DEMO_BYPASS_AUTH,
      result: demoBypassEnabled
    })
  }

  return demoBypassEnabled
}

function markProgressMutation() {
  progressMutationVersion += 1
  return progressMutationVersion
}

function clearScheduledSyncTimer() {
  if (scheduledSyncTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(scheduledSyncTimer)
  }

  scheduledSyncTimer = null
}

function buildLocalFinalSummary(progress, user = null) {
  const summary = progress?.finalResult?.summary || progress?.journeySummary || buildJourneySummary(progress)
  const learner = user
    ? {
        userId: user.userId || user.id || '',
        id: user.userId || user.id || '',
        fullName: user.fullName || '',
        username: user.username || '',
        email: user.email || '',
        birthday: user.birthday || '',
        section: user.section || '',
        accountStatus: user.accountStatus || 'ACTIVE',
        role: user.role || 'student',
        createdAt: user.createdAt || '',
        updatedAt: user.updatedAt || ''
      }
    : null

  return {
    learner,
    status: progress?.overallStatus === 'PASSED' ? 'PASSED' : 'NOT_PASSED',
    awardedAt: progress?.completedAt || progress?.finalResult?.awardedAt || '',
    summary,
    scores: progress?.scores || buildScoreState(progress)
  }
}

function rankOverallStatus(status) {
  const normalizedStatus = String(status || '')
    .trim()
    .toUpperCase()

  if (normalizedStatus === 'PASSED') {
    return 2
  }

  if (normalizedStatus === 'IN_PROGRESS') {
    return 1
  }

  return 0
}

function pickLatestTimestamp(left, right) {
  const leftValue = String(left || '').trim()
  const rightValue = String(right || '').trim()

  if (!leftValue) {
    return rightValue
  }

  if (!rightValue) {
    return leftValue
  }

  return rightValue > leftValue ? rightValue : leftValue
}

function countAnswerEntries(answer) {
  if (!answer || typeof answer !== 'object' || Array.isArray(answer)) {
    return hasAnswerValue(answer) ? 1 : 0
  }

  return Object.entries(answer).filter(
    ([key, value]) => !['assessmentResult', 'gradingResult'].includes(key) && hasAnswerValue(value)
  ).length
}

function pickPreferredAssessmentResult(localResult, incomingResult) {
  if (!localResult) {
    return incomingResult || null
  }

  if (!incomingResult) {
    return localResult
  }

  const localPassed = Boolean(localResult.passed)
  const incomingPassed = Boolean(incomingResult.passed)

  if (localPassed !== incomingPassed) {
    return localPassed ? localResult : incomingResult
  }

  const localScore = Number(localResult.scorePercent || 0)
  const incomingScore = Number(incomingResult.scorePercent || 0)

  if (localScore !== incomingScore) {
    return localScore > incomingScore ? localResult : incomingResult
  }

  const localDetailCount = Object.keys(localResult.questionResults || {}).length
  const incomingDetailCount = Object.keys(incomingResult.questionResults || {}).length

  return localDetailCount >= incomingDetailCount ? localResult : incomingResult
}

function mergeAnswerPayload(localAnswer, incomingAnswer) {
  if (!hasAnswerValue(localAnswer)) {
    return incomingAnswer
  }

  if (!hasAnswerValue(incomingAnswer)) {
    return localAnswer
  }

  if (
    localAnswer &&
    incomingAnswer &&
    typeof localAnswer === 'object' &&
    typeof incomingAnswer === 'object' &&
    !Array.isArray(localAnswer) &&
    !Array.isArray(incomingAnswer)
  ) {
    const mergedAnswer = {
      ...incomingAnswer,
      ...localAnswer
    }

    const preferredAssessmentResult = pickPreferredAssessmentResult(
      localAnswer.assessmentResult,
      incomingAnswer.assessmentResult
    )
    const preferredGradingResult = pickPreferredAssessmentResult(
      localAnswer.gradingResult,
      incomingAnswer.gradingResult
    )

    if (preferredAssessmentResult) {
      mergedAnswer.assessmentResult = preferredAssessmentResult
    }

    if (preferredGradingResult) {
      mergedAnswer.gradingResult = preferredGradingResult
    }

    return countAnswerEntries(localAnswer) >= countAnswerEntries(incomingAnswer)
      ? { ...incomingAnswer, ...mergedAnswer }
      : { ...localAnswer, ...mergedAnswer }
  }

  return hasAnswerValue(localAnswer) ? localAnswer : incomingAnswer
}

function mergeQuestRecord(localRecord = {}, incomingRecord = {}) {
  const completed = Boolean(localRecord.completed || localRecord.passed || incomingRecord.completed || incomingRecord.passed)
  const passed = Boolean(localRecord.passed || incomingRecord.passed)
  const started = Boolean(
    localRecord.started ||
      incomingRecord.started ||
      completed ||
      Number(localRecord.attempts || 0) > 0 ||
      Number(incomingRecord.attempts || 0) > 0 ||
      hasAnswerValue(localRecord.answer) ||
      hasAnswerValue(incomingRecord.answer)
  )

  return {
    ...incomingRecord,
    ...localRecord,
    started,
    completed,
    passed,
    attempts: Math.max(Number(localRecord.attempts || 0), Number(incomingRecord.attempts || 0)),
    answer: mergeAnswerPayload(localRecord.answer, incomingRecord.answer),
    startedAt:
      String(localRecord.startedAt || '').trim() || String(incomingRecord.startedAt || '').trim() || '',
    completedAt:
      String(localRecord.completedAt || '').trim() || String(incomingRecord.completedAt || '').trim() || ''
  }
}

function mergeProgressState(localProgress, incomingProgress) {
  if (!localProgress) {
    return incomingProgress
  }

  if (!incomingProgress) {
    return localProgress
  }

  const mergedProgress = {
    ...incomingProgress,
    ...localProgress,
    quests: {},
    scores: {
      ...(incomingProgress.scores || {}),
      ...(localProgress.scores || {})
    },
    finalResult: {
      ...(incomingProgress.finalResult || {}),
      ...(localProgress.finalResult || {})
    }
  }

  QUESTS.forEach((quest) => {
    mergedProgress.quests[quest.id] = mergeQuestRecord(
      localProgress.quests?.[quest.id] || {},
      incomingProgress.quests?.[quest.id] || {}
    )
  })

  mergedProgress.overallStatus =
    rankOverallStatus(localProgress.overallStatus) >= rankOverallStatus(incomingProgress.overallStatus)
      ? localProgress.overallStatus || incomingProgress.overallStatus || 'NOT_STARTED'
      : incomingProgress.overallStatus || localProgress.overallStatus || 'NOT_STARTED'

  mergedProgress.completedAt = pickLatestTimestamp(localProgress.completedAt, incomingProgress.completedAt)
  mergedProgress.lastUpdatedAt = pickLatestTimestamp(localProgress.lastUpdatedAt, incomingProgress.lastUpdatedAt)
  mergedProgress.scores = {
    ...mergedProgress.scores,
    quest1Score: Math.max(
      Number(localProgress.scores?.quest1Score || 0),
      Number(incomingProgress.scores?.quest1Score || 0)
    ),
    quest2Score: Math.max(
      Number(localProgress.scores?.quest2Score || 0),
      Number(incomingProgress.scores?.quest2Score || 0)
    ),
    quest4Score: Math.max(
      Number(localProgress.scores?.quest4Score || 0),
      Number(incomingProgress.scores?.quest4Score || 0)
    ),
    quest5Score: Math.max(
      Number(localProgress.scores?.quest5Score || 0),
      Number(incomingProgress.scores?.quest5Score || 0)
    ),
    quest6Score: Math.max(
      Number(localProgress.scores?.quest6Score || 0),
      Number(incomingProgress.scores?.quest6Score || 0)
    ),
    totalScore: Math.max(
      Number(localProgress.scores?.totalScore || 0),
      Number(incomingProgress.scores?.totalScore || 0)
    ),
    passed: Boolean(localProgress.scores?.passed || incomingProgress.scores?.passed),
    lastUpdated: pickLatestTimestamp(
      localProgress.scores?.lastUpdated,
      incomingProgress.scores?.lastUpdated
    )
  }

  return mergedProgress
}

export const useProgressStore = defineStore('progress', {
  state: () => ({
    progress: cloneDefaultProgress(),
    loadedEmail: '',
    loadedUserId: '',
    introCompleted: false,
    isLoading: false,
    isRefreshingSession: false,
    isSyncing: false,
    hydratedFromSession: false,
    syncPending: false,
    pendingQuestSyncIds: [],
    lastError: '',
    lastSyncedAt: '',
    summaryCache: null
  }),
  getters: {
    completedQuestCount(state) {
      return state.progress.journeySummary.passedMainQuests
    },
    mainQuestProgressPercent() {
      return this.progress.journeySummary.mainQuestPercent
    },
    completedJourneyStageCount() {
      return this.progress.journeySummary.completedStages
    },
    overallJourneyPercent() {
      return this.progress.journeySummary.progressPercent
    },
    isEndQuestUnlocked() {
      return MAIN_QUESTS.every((quest) => this.progress.quests[quest.id]?.completed)
    },
    hasPassedJourney(state) {
      return state.progress.overallStatus === 'PASSED'
    },
    hasFullModuleAccess() {
      const authStore = useAuthStore()
      return canBypassModuleLocks(authStore.modulePreviewUser)
    }
  },
  actions: {
    isLocalOnlySession() {
      const authStore = useAuthStore()
      const shouldSkipSync = isDemoLocalOnlyMode(authStore) && !shouldDemoPersistToDatabase(authStore)
      
      if (authStore?.isDemoSession) {
        console.log('[DEMO_PERSIST_DEBUG] isLocalOnlySession check:', {
          isDemoLocalOnlyMode: isDemoLocalOnlyMode(authStore),
          shouldDemoPersist: shouldDemoPersistToDatabase(authStore),
          shouldSkipSync,
          isOfflineLocalSession: authStore.isOfflineLocalSession,
          result: shouldSkipSync || authStore.isOfflineLocalSession
        })
      }
      
      return shouldSkipSync || authStore.isOfflineLocalSession
    },
    getResolvedIdentity(identity = null) {
      const authStore = useAuthStore()
      return resolveIdentity(identity, authStore.user)
    },
    buildSessionSnapshot() {
      return {
        userId: this.loadedUserId || '',
        email: this.loadedEmail || '',
        progress: this.progress,
        introCompleted: this.introCompleted,
        syncPending: this.syncPending,
        pendingQuestSyncIds: this.pendingQuestSyncIds,
        lastSyncedAt: this.lastSyncedAt,
        summaryCache: this.summaryCache,
        snapshotRevision: progressMutationVersion
      }
    },
    persistSessionSnapshot() {
      if (!this.loadedUserId && !this.loadedEmail) {
        return
      }

      saveProgressSnapshot(this.buildSessionSnapshot())

      if (this.syncPending && this.loadedUserId) {
        void this.persistOutboxMirror()
      }
    },
    async persistOutboxMirror() {
      const userId = String(this.loadedUserId || '').trim()
      if (!userId || !this.syncPending) {
        return
      }

      await upsertOutboxEntry(userId, {
        email: this.loadedEmail || '',
        status: 'pending',
        pendingQuestSyncIds: this.pendingQuestSyncIds,
        includeFinalSummary: this.progress.overallStatus === 'PASSED',
        progressRevision: progressMutationVersion,
        lastError: ''
      })
    },
    async reconcileOutboxFromIdb() {
      const authStore = useAuthStore()
      const userId = String(this.loadedUserId || authStore.user?.userId || authStore.user?.id || '').trim()

      if (!userId) {
        return
      }

      const row = await loadOutboxEntry(userId)

      if (!row) {
        return
      }

      if (row.status === 'pending' || row.status === 'failed' || row.status === 'in_flight') {
        this.syncPending = true

        if (Array.isArray(row.pendingQuestSyncIds) && row.pendingQuestSyncIds.length) {
          this.pendingQuestSyncIds = [
            ...new Set([...this.pendingQuestSyncIds, ...row.pendingQuestSyncIds].map((item) => String(item || '').trim()))
          ].filter(Boolean)
        }
      }
    },
    restoreSessionSnapshot(identity = null, prefetchedSnapshot = null, options = {}) {
      const snapshot = prefetchedSnapshot || loadProgressSnapshot()
      const resolvedIdentity = this.getResolvedIdentity(identity)

      if (!snapshot) {
        return false
      }

      const snapshotKey = buildIdentityKey(snapshot)
      const identityKey = buildIdentityKey(resolvedIdentity)

      if (identityKey !== '|' && snapshotKey !== identityKey) {
        return false
      }

      this.loadedEmail = String(snapshot.email || resolvedIdentity.email || '')
        .trim()
        .toLowerCase()
      this.loadedUserId = snapshot.userId || resolvedIdentity.userId || ''
      this.syncPending = Boolean(snapshot.syncPending)
      this.pendingQuestSyncIds = Array.isArray(snapshot.pendingQuestSyncIds)
        ? [...new Set(snapshot.pendingQuestSyncIds.map((item) => String(item || '').trim()).filter(Boolean))]
        : []
      this.summaryCache = snapshot.summaryCache || null
      this.lastSyncedAt = snapshot.lastSyncedAt || ''
      this.hydratedFromSession = true

      if (snapshot.progress) {
        this.normalizeProgress(snapshot.progress, options)
      } else {
        this.progress = cloneDefaultProgress()
        this.refreshDerivedState(options)
      }

      this.introCompleted = Boolean(snapshot.introCompleted || this.introCompleted)
      return true
    },
    async restorePersistedSnapshot(identity = null, options = {}) {
      if (this.restoreSessionSnapshot(identity, null, options)) {
        return true
      }

      const resolvedIdentity = this.getResolvedIdentity(identity)
      const userId = String(resolvedIdentity.userId || '').trim()

      if (!userId) {
        return false
      }

      const snapshot = await loadProgressRecord(userId)

      if (!snapshot) {
        return false
      }

      return this.restoreSessionSnapshot(resolvedIdentity, snapshot, options)
    },
    applyOfflineHydratedSnapshot(snapshot, options = {}) {
      // Bootstrap already validated identity matching; reuse restore logic.
      return this.restoreSessionSnapshot(null, snapshot, options)
    },
    async adoptAuthenticatedUser(previousUser = null, nextUser = null, options = {}) {
      const previousUserId = String(previousUser?.userId || previousUser?.id || '').trim()
      const nextUserId = String(nextUser?.userId || nextUser?.id || '').trim()
      const nextEmail = String(nextUser?.email || '').trim().toLowerCase()

      this.loadedUserId = nextUserId || this.loadedUserId
      this.loadedEmail = nextEmail || this.loadedEmail

      if (options.markSyncPending) {
        this.markSyncPending()
      } else {
        this.persistSessionSnapshot()
      }

      if (previousUserId && nextUserId && previousUserId !== nextUserId) {
        await clearOfflineDataForUserId(previousUserId)
      }

      return true
    },
    applyDemoSession(identity = null) {
      const resolvedIdentity = this.getResolvedIdentity(identity)

      this.loadedEmail = String(resolvedIdentity.email || '').trim().toLowerCase()
      this.loadedUserId = resolvedIdentity.userId || ''
      this.progress = cloneDefaultProgress()
      this.introCompleted = true
      this.isLoading = false
      this.isRefreshingSession = false
      this.isSyncing = false
      this.hydratedFromSession = true
      this.syncPending = false
      this.pendingQuestSyncIds = []
      this.lastError = ''
      this.lastSyncedAt = ''
      this.summaryCache = null
      return this.progress
    },
    async resetDemoProgress(identity = null) {
      const authStore = useAuthStore()
      const resolvedIdentity = this.getResolvedIdentity(identity)

      if (!authStore.isDemoSession && !authStore.isDemoBypassActive) {
        return false
      }

      clearScheduledSyncTimer()
      loadUserProgressPromise = null
      loadUserProgressKey = ''
      syncProgressPromise = null
      progressMutationVersion = 0

      if (resolvedIdentity.userId) {
        await clearOfflineDataForUserId(resolvedIdentity.userId)
      }

      this.resetProgress()
      authStore.resetDemoSession({
        user: resolvedIdentity.userId ? authStore.user : null,
        persist: true
      })
      this.applyDemoSession(resolvedIdentity)
      this.persistSessionSnapshot()
      return true
    },
    applyBackendState(response = {}, identity = null) {
      const resolvedIdentity = this.getResolvedIdentity(identity)

      this.loadedEmail = String(resolvedIdentity.email || response.user?.email || this.loadedEmail || '')
        .trim()
        .toLowerCase()
      this.loadedUserId =
        resolvedIdentity.userId || response.user?.userId || response.user?.id || this.loadedUserId

      if (response.appState || response.progress) {
        const incomingProgress = response.appState || response.progress
        const nextProgress =
          hasValidLocalProgressSnapshot(this.progress, this.introCompleted, this.lastSyncedAt) ||
          this.syncPending
            ? mergeProgressState(this.progress, incomingProgress)
            : incomingProgress
        this.normalizeProgress(nextProgress, { persist: true })
      } else {
        this.progress = cloneDefaultProgress()
        this.refreshDerivedState({ persist: true })
      }

      if (response.finalSummary) {
        this.summaryCache = response.finalSummary
      }

      this.lastSyncedAt = response.updatedAt || new Date().toISOString()
      this.syncPending = false
      this.pendingQuestSyncIds = []
      this.hydratedFromSession = true
      this.persistSessionSnapshot()
      return response
    },
    queueQuestSync(questId) {
      const normalizedQuestId = String(questId || '').trim()

      if (!normalizedQuestId) {
        return
      }

      this.pendingQuestSyncIds = [...new Set([...this.pendingQuestSyncIds, normalizedQuestId])]
      this.persistSessionSnapshot()
    },
    markSyncPending() {
      markProgressMutation()
      this.syncPending = true
      this.persistSessionSnapshot()
    },
    scheduleSyncProgress(identity = null, options = {}) {
      const delayMs = options.immediate === true ? 0 : Math.max(0, Number(options.delayMs ?? 180))

      if (typeof window === 'undefined') {
        return this.syncProgress(identity, {
          requestOptions: options.requestOptions
        })
      }

      clearScheduledSyncTimer()
      scheduledSyncTimer = window.setTimeout(() => {
        scheduledSyncTimer = null
        void this.syncProgress(identity, {
          requestOptions: options.requestOptions
        })
      }, delayMs)

      return true
    },
    refreshDerivedState(options = {}) {
      this.progress.journeySummary = buildJourneySummary(this.progress)
      this.progress.scores = buildScoreState(this.progress)
      this.progress.finalResult = {
        status: this.progress.overallStatus === 'PASSED' ? 'PASSED' : 'NOT_PASSED',
        awardedAt:
          this.progress.overallStatus === 'PASSED'
            ? this.progress.finalResult?.awardedAt || this.progress.completedAt || ''
            : '',
        summary: this.progress.journeySummary
      }
      this.introCompleted = this.introCompleted || hasCompletedIntro(this.progress)
      if (options.persist !== false) {
        this.persistSessionSnapshot()
      }
    },
    normalizeProgress(progress, options = {}) {
      const base = cloneDefaultProgress()
      const merged = {
        ...base,
        ...progress,
        quests: {
          ...base.quests,
          ...(progress?.quests || {})
        },
        scores: {
          ...base.scores,
          ...(progress?.scores || {})
        },
        finalResult: {
          ...base.finalResult,
          ...(progress?.finalResult || {})
        }
      }

      merged.quests = QUESTS.reduce((result, quest) => {
        result[quest.id] = sanitizeQuestRecord(
          quest,
          merged.quests?.[quest.id] || base.quests[quest.id],
          merged.overallStatus
        )
        return result
      }, {})

      this.progress = merged
      this.refreshDerivedState(options)
      return this.progress
    },
    markIntroCompleted() {
      this.introCompleted = true
      this.persistSessionSnapshot()
    },
    async loadUserProgress(identity = null, options = {}) {
      const authStore = useAuthStore()
      const resolvedIdentity = this.getResolvedIdentity(identity)
      const identityKey = buildIdentityKey(resolvedIdentity)
      const shouldForce = options.force === true
      const isBackgroundRefresh = options.background === true

      if (!resolvedIdentity.userId && !resolvedIdentity.email) {
        return null
      }

      if (!shouldForce && identityKey !== '|' && this.hasHydratedProgressFor(resolvedIdentity)) {
        return {
          appState: this.progress,
          finalSummary: this.summaryCache,
          updatedAt: this.lastSyncedAt
        }
      }

      if (isDemoLocalOnlyMode(authStore) && !shouldDemoPersistToDatabase(authStore)) {
        if (authStore?.isDemoSession) {
          console.log('[DEMO_PERSIST_DEBUG] loadUserProgress returning local cache for demo user')
        }
        return {
          appState: this.progress,
          finalSummary: this.summaryCache,
          updatedAt: this.lastSyncedAt
        }
      }

      if (loadUserProgressPromise && loadUserProgressKey === identityKey) {
        return loadUserProgressPromise
      }

      if (isBackgroundRefresh) {
        this.isRefreshingSession = true
      } else {
        this.isLoading = true
      }

      this.loadedEmail = String(resolvedIdentity.email || '').trim().toLowerCase()
      this.loadedUserId = resolvedIdentity.userId || ''
      this.lastError = ''

      loadUserProgressKey = identityKey
      loadUserProgressPromise = Promise.resolve()
        .then(async () => {
          if (!isBackendConfigured()) {
            throw new Error('Google Sheets backend is not configured.')
          }

          if (typeof navigator !== 'undefined' && !navigator.onLine) {
            if (this.hasHydratedProgressFor(resolvedIdentity)) {
              return {
                appState: this.progress,
                finalSummary: this.summaryCache,
                updatedAt: this.lastSyncedAt
              }
            }

            throw new Error('Connection lost. Unable to load progress from Google Sheets.')
          }

          const response = await getUserProgress(resolvedIdentity, {
            includeFinalSummary: options.includeFinalSummary === true
          })

          return this.applyBackendState(response, resolvedIdentity)
        })
        .catch((error) => {
          if (!isBackgroundRefresh || !this.hydratedFromSession) {
            this.lastError = error.message || 'Unable to load progress from Google Sheets.'
          }

          return null
        })
        .finally(() => {
          if (isBackgroundRefresh) {
            this.isRefreshingSession = false
          } else {
            this.isLoading = false
          }

          loadUserProgressPromise = null
          loadUserProgressKey = ''
        })

      return loadUserProgressPromise
    },
    async loadFinalSummary(identity = null, options = {}) {
      const authStore = useAuthStore()
      const resolvedIdentity = resolveIdentity(identity, authStore.user)
      const fallbackSummary = this.summaryCache || buildLocalFinalSummary(this.progress, authStore.user)

      if (!resolvedIdentity.userId && !resolvedIdentity.email) {
        return fallbackSummary
      }

      if (this.summaryCache && options.force !== true) {
        return this.summaryCache
      }

      if (isDemoLocalOnlyMode(authStore)) {
        return fallbackSummary
      }

      if (!isGoogleSheetsAvailable()) {
        return fallbackSummary
      }

      try {
        const response = await getFinalSummary(resolvedIdentity)

        if (response.finalSummary) {
          this.summaryCache = response.finalSummary
          this.persistSessionSnapshot()
        }

        return response.finalSummary || fallbackSummary
      } catch (error) {
        this.lastError = error.message || 'Unable to load the final summary.'
        return fallbackSummary
      }
    },
    hasHydratedProgressFor(identity = null) {
      const resolvedIdentity = this.getResolvedIdentity(identity)

      if (!resolvedIdentity.userId && !resolvedIdentity.email) {
        return false
      }

      if (
        !this.hydratedFromSession ||
        buildIdentityKey(resolvedIdentity) !==
          buildIdentityKey({ userId: this.loadedUserId, email: this.loadedEmail })
      ) {
        return false
      }

      return hasValidLocalProgressSnapshot(this.progress, this.introCompleted, this.lastSyncedAt)
    },
    getQuestStatus(questId) {
      const quest = getQuestMetaById(questId)
      const record = this.progress.quests[questId]

      if (!quest || !record) {
        return 'Locked'
      }

      if (this.hasFullModuleAccess) {
        return record.completed || record.passed ? 'Completed' : 'Unlocked'
      }

      if (quest.type === 'ending') {
        if (record.completed || this.hasPassedJourney) {
          return 'Completed'
        }

        if (!this.isEndQuestUnlocked) {
          return 'Locked'
        }

        return record.started ? 'In Progress' : 'Unlocked'
      }

      if (!this.isQuestUnlocked(questId)) {
        return 'Locked'
      }

      if (record.completed || record.passed) {
        return 'Completed'
      }

      if (record.started) {
        return 'In Progress'
      }

      return 'Unlocked'
    },
    getQuestProgressValue(questId) {
      const record = this.progress.quests[questId]
      const quest = getQuestMetaById(questId)
      return buildQuestProgressValue(quest, record, {
        isEndQuestUnlocked: this.isEndQuestUnlocked,
        completedStages: this.progress.journeySummary.completedStages,
        totalStages: this.progress.journeySummary.totalStages
      })
    },
    isQuestUnlocked(questId) {
      const quest = getQuestMetaById(questId)

      if (!quest) {
        return false
      }

      if (this.hasFullModuleAccess) {
        return true
      }

      if (quest.type === 'ending') {
        return this.isEndQuestUnlocked
      }

      if (quest.order === 1) {
        return true
      }

      const previousQuest = MAIN_QUESTS.find((item) => item.order === quest.order - 1)
      return previousQuest ? this.progress.quests[previousQuest.id]?.completed : false
    },
    async startQuest(questId) {
      if (this.hasFullModuleAccess) {
        return true
      }

      const record = this.progress.quests[questId]

      if (!record || record.started) {
        return true
      }

      record.started = true
      record.startedAt = new Date().toISOString()
      this.progress.overallStatus = 'IN_PROGRESS'
      this.refreshDerivedState()
      if (!this.isLocalOnlySession()) {
        this.markSyncPending()
      }
      // Intentionally no scheduleSyncProgress: sync on checkpoint/submit/complete or page unload.
      return true
    },
    async saveQuestCheckpoint(questId, answer) {
      if (this.hasFullModuleAccess) {
        return true
      }

      const record = this.progress.quests[questId]

      if (!record || record.completed) {
        return true
      }

      record.started = true
      record.answer = answer
      record.startedAt = record.startedAt || new Date().toISOString()
      this.progress.overallStatus = 'IN_PROGRESS'
      this.refreshDerivedState()

      if (!this.isLocalOnlySession()) {
        this.markSyncPending()
        this.scheduleSyncProgress(null, {
          delayMs: QUEST_AUTOSAVE_DEBOUNCE_MS
        })
      }

      return true
    },
    async completeQuest(questId, answer, options = {}) {
      if (this.hasFullModuleAccess) {
        return true
      }

      const record = this.progress.quests[questId]

      if (!record) {
        return true
      }

      const passed = options.passed ?? true
      record.started = true
      record.startedAt = record.startedAt || new Date().toISOString()
      record.completed = true
      record.passed = Boolean(passed)
      record.answer = answer
      record.attempts += 1
      record.completedAt = new Date().toISOString()
      this.progress.overallStatus = 'IN_PROGRESS'
      this.refreshDerivedState()

      if (!this.isLocalOnlySession()) {
        this.queueQuestSync(questId)
        this.markSyncPending()
        this.scheduleSyncProgress(null, {
          immediate: true,
          questIds: [questId]
        })
      }

      return true
    },
    async recordAttempt(questId, answer) {
      if (this.hasFullModuleAccess) {
        return true
      }

      const record = this.progress.quests[questId]

      if (!record) {
        return true
      }

      record.started = true
      record.startedAt = record.startedAt || new Date().toISOString()
      record.answer = answer
      record.attempts += 1
      this.progress.overallStatus = 'IN_PROGRESS'
      this.refreshDerivedState()

      if (!this.isLocalOnlySession()) {
        this.markSyncPending()
        this.scheduleSyncProgress(null, {
          delayMs: QUEST_AUTOSAVE_DEBOUNCE_MS
        })
      }

      return true
    },
    async markJourneyPassed() {
      if (this.hasFullModuleAccess) {
        return this.summaryCache
      }

      const authStore = useAuthStore()
      const completedAt = new Date().toISOString()
      const endQuest = this.progress.quests['end-quest']

      endQuest.started = true
      endQuest.startedAt = endQuest.startedAt || completedAt
      endQuest.completed = true
      endQuest.passed = true
      endQuest.attempts += 1
      endQuest.completedAt = completedAt
      endQuest.answer = {
        finalStatus: 'PASSED',
        awardedAt: completedAt,
        summary: null
      }

      this.progress.overallStatus = 'PASSED'
      this.progress.completedAt = completedAt
      this.refreshDerivedState()
      endQuest.answer.summary = this.progress.journeySummary
      this.summaryCache = buildLocalFinalSummary(this.progress, authStore.user)

      if (!isDemoLocalOnlyMode(authStore) || shouldDemoPersistToDatabase(authStore)) {
        this.queueQuestSync('end-quest')
        this.markSyncPending()
        this.scheduleSyncProgress(null, {
          immediate: true,
          questIds: ['end-quest']
        })
      }

      return this.summaryCache
    },
    async syncProgress(identity = null, options = {}) {
      const authStore = useAuthStore()
      const resolvedIdentity = this.getResolvedIdentity(identity)

      // Debug logging for demo persistence
      if (authStore?.isDemoSession) {
        console.log('[DEMO_PERSIST_DEBUG] syncProgress called for demo user', {
          isDemoSession: authStore.isDemoSession,
          isDemoBypassActive: authStore.isDemoBypassActive,
          isDemoLocalOnlyMode: isDemoLocalOnlyMode(authStore),
          shouldDemoPersist: shouldDemoPersistToDatabase(authStore),
          env_VITE_DEMO_BYPASS_AUTH: import.meta.env.VITE_DEMO_BYPASS_AUTH,
          resolvedUserId: resolvedIdentity.userId,
          resolvedEmail: resolvedIdentity.email
        })
      }

      if (isDemoLocalOnlyMode(authStore) && !shouldDemoPersistToDatabase(authStore)) {
        if (authStore?.isDemoSession) {
          console.log('[DEMO_PERSIST_DEBUG] Demo user is local-only, skipping backend sync')
        }
        this.syncPending = false
        this.pendingQuestSyncIds = []
        this.lastError = ''
        this.persistSessionSnapshot()
        return true
      }

      if (!resolvedIdentity.email && !resolvedIdentity.userId) {
        return false
      }

      if (!hasValidLocalProgressSnapshot(this.progress, this.introCompleted, this.lastSyncedAt)) {
        return false
      }

      if (syncProgressPromise) {
        return syncProgressPromise
      }

      clearScheduledSyncTimer()

      let initialQuestIds = Array.isArray(options.questIds)
        ? options.questIds.map((item) => String(item || '').trim()).filter(Boolean)
        : []

      syncProgressPromise = Promise.resolve()
        .then(async () => {
          while (this.syncPending || this.pendingQuestSyncIds.length || initialQuestIds.length) {
            const requestedQuestIds = [
              ...new Set([...this.pendingQuestSyncIds, ...initialQuestIds])
            ]
            const syncVersion = progressMutationVersion
            initialQuestIds = []

            this.loadedEmail = String(resolvedIdentity.email || '').trim().toLowerCase()
            this.loadedUserId = resolvedIdentity.userId || this.loadedUserId
            this.progress.lastUpdatedAt = new Date().toISOString()
            this.progress.scores.lastUpdated = this.progress.lastUpdatedAt
            this.refreshDerivedState()

            const userId = String(resolvedIdentity.userId || this.loadedUserId || '').trim()

            if (this.syncPending && userId) {
              const existingOutbox = await loadOutboxEntry(userId)
              if (!existingOutbox) {
                await this.persistOutboxMirror()
              }
            }

            if (!isBackendConfigured()) {
              this.lastError = 'Google Sheets backend is not configured.'
              this.syncPending = true
              await this.persistOutboxMirror()
              this.persistSessionSnapshot()
              return false
            }

            if (typeof navigator !== 'undefined' && !navigator.onLine) {
              this.lastError = 'Connection lost. Current changes are waiting to save to Google Sheets.'
              this.syncPending = true
              await this.persistOutboxMirror()
              this.persistSessionSnapshot()
              return false
            }

            let lockToken = null
            try {
              if (userId && this.syncPending) {
                await this.persistOutboxMirror()
              }

              // Claim exclusive sync ownership for this user (cross-tab safe).
              if (userId) {
                lockToken = generateOutboxLockToken()
                const claimed = await markOutboxInFlight(userId, lockToken)

                if (!claimed) {
                  const currentOutbox = await loadOutboxEntry(userId)
                  if (currentOutbox?.pendingQuestSyncIds) {
                    this.pendingQuestSyncIds = normalizeQuestIdList(currentOutbox.pendingQuestSyncIds)
                  }
                  this.syncPending = true
                  await sleep(300)
                  continue
                }

                const ownedRow = await loadOutboxEntry(userId)
                const owns = ownedRow && ownedRow.status === 'in_flight' && ownedRow.lockToken === lockToken

                if (!owns) {
                  const currentOutbox = ownedRow || (await loadOutboxEntry(userId))
                  if (currentOutbox?.pendingQuestSyncIds) {
                    this.pendingQuestSyncIds = normalizeQuestIdList(currentOutbox.pendingQuestSyncIds)
                  }
                  this.syncPending = true
                  await sleep(300)
                  continue
                }
              }

              let contentDefinitions = getAllQuestContentDefinitions()

              if (
                requestedQuestIds.length &&
                shouldLoadQuestContentForSync(this.progress, contentDefinitions, requestedQuestIds)
              ) {
                await ensureQuestContentLoaded()
                contentDefinitions = getAllQuestContentDefinitions()
              }

              // UI: only block the shell while the Google Sheets sync HTTP call is in flight — not during
              // IndexedDB lock waits, outbox retries, or content preload (prevents overlay flicker/spam).
              let response
              this.isSyncing = true
              try {
                response = await syncUserJourney(
                  authStore.user || resolvedIdentity,
                  this.progress,
                  contentDefinitions,
                  {
                    questIds: requestedQuestIds,
                    includeFinalSummary: this.progress.overallStatus === 'PASSED',
                    requestOptions: options.requestOptions
                  }
                )
              } finally {
                this.isSyncing = false
              }

              this.lastSyncedAt = response.updatedAt || new Date().toISOString()
              this.lastError = ''

              if (response.finalSummary) {
                this.summaryCache = response.finalSummary
              }

              const hasNewLocalChanges = progressMutationVersion > syncVersion

              let nextPendingQuestSyncIds = this.pendingQuestSyncIds.filter(
                (questId) => !requestedQuestIds.includes(questId)
              )

              if (userId && lockToken) {
                const outboxAfter = await loadOutboxEntry(userId)
                const durablePending = normalizeQuestIdList(outboxAfter?.pendingQuestSyncIds)
                const mergedPending = normalizeQuestIdList([...durablePending, ...this.pendingQuestSyncIds])

                nextPendingQuestSyncIds = mergedPending.filter(
                  (questId) => !requestedQuestIds.includes(questId)
                )
              }

              this.pendingQuestSyncIds = nextPendingQuestSyncIds
              this.syncPending = hasNewLocalChanges || nextPendingQuestSyncIds.length > 0

              // Atomically advance durable outbox state (no delete-then-reupsert crash window).
              if (userId && lockToken) {
                const outboxAfter = await loadOutboxEntry(userId)
                const includeFinalSummary =
                  this.progress.overallStatus === 'PASSED' || Boolean(outboxAfter?.includeFinalSummary)

                if (this.syncPending) {
                  const updated = await transitionOutboxInFlightToPending(userId, lockToken, {
                    pendingQuestSyncIds: nextPendingQuestSyncIds,
                    includeFinalSummary,
                    progressRevision: progressMutationVersion
                  })

                  if (!updated) {
                    await sleep(300)
                    continue
                  }
                } else {
                  const cleared = await clearOutboxEntry(userId, lockToken)

                  if (!cleared) {
                    await sleep(300)
                    continue
                  }
                }
              }

              this.persistSessionSnapshot()

              if (!this.syncPending) {
                return true
              }
            } catch (error) {
              // Retries call syncUserJourney again with the same logical state. If the Apps Script
              // backend writes duplicate Responses rows on repeat, add a clientMutationId in the API
              // payload and dedupe server-side (not implemented here).
              this.lastError = error.message || 'Unable to sync progress to Google Sheets.'
              this.syncPending = true

              if (userId) {
                await markOutboxFailed(userId, lockToken, this.lastError)
              }

              await this.persistOutboxMirror()
              this.persistSessionSnapshot()
              return false
            }
          }

          return true
        })
        .finally(() => {
          syncProgressPromise = null
        })

      return syncProgressPromise
    },
    resetProgress() {
      loadUserProgressPromise = null
      loadUserProgressKey = ''
      syncProgressPromise = null
      clearScheduledSyncTimer()
      progressMutationVersion = 0
      this.progress = cloneDefaultProgress()
      this.loadedEmail = ''
      this.loadedUserId = ''
      this.introCompleted = false
      this.isLoading = false
      this.isRefreshingSession = false
      this.isSyncing = false
      this.hydratedFromSession = false
      this.syncPending = false
      this.pendingQuestSyncIds = []
      this.lastError = ''
      this.lastSyncedAt = ''
      this.summaryCache = null
      clearSessionCache()
    }
  }
})
