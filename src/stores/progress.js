import { defineStore } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { getUserProgress, syncUserJourney } from '@/services/api/progressApi'
import { getFinalSummary } from '@/services/api/summaryApi'
import { isBackendConfigured } from '@/services/api/client'
import {
  QUEST_THREE_SCENES,
  getQuestThreeCurrentSceneOrder,
  getQuestThreeReadCount
} from '@/data/questThreeLesson'
import { MAIN_QUESTS, QUESTS, getQuestById } from '@/services/questCatalog'

const GRADED_QUEST_MAP = {
  'quest-1': 'quest1Score',
  'quest-2': 'quest2Score',
  'quest-4': 'quest4Score',
  'quest-5': 'quest5Score',
  'quest-6': 'quest6Score'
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
    const savedScore = Number(progress?.quests?.[questId]?.answer?.assessmentResult?.scorePercent)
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
  const fields = quest?.task?.fields || []

  if (!fields.length || !answer || typeof answer !== 'object' || Array.isArray(answer)) {
    return hasAnswerValue(answer) ? 1 : 0
  }

  return fields.reduce((count, field) => (hasAnswerValue(answer[field.key]) ? count + 1 : count), 0)
}

function clampPercent(value) {
  const parsedValue = Number(value || 0)

  if (!Number.isFinite(parsedValue)) {
    return 0
  }

  return Math.min(100, Math.max(0, Math.round(parsedValue)))
}

function getQuestFieldCompletionRatio(quest, answer) {
  const totalFields = quest?.task?.fields?.length || 0

  if (!totalFields) {
    return 0
  }

  return Math.min(1, Math.max(0, countAnsweredFields(quest, answer) / totalFields))
}

function getQuestThreeCompletionRatio(answer = {}, isCompleted = false) {
  if (isCompleted) {
    return 1
  }

  const totalScenes = QUEST_THREE_SCENES.length || 1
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
    const flowComplete =
      getQuestThreeReadCount(nextRecord.answer, false) >= QUEST_THREE_SCENES.length ||
      Boolean(nextRecord.answer?.lessonRead)
    const shouldComplete = Boolean(nextRecord.completed || nextRecord.passed) && flowComplete

    nextRecord.completed = shouldComplete
    nextRecord.passed = shouldComplete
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

function isGoogleSheetsAvailable() {
  return isBackendConfigured() && (typeof navigator === 'undefined' || navigator.onLine)
}

export const useProgressStore = defineStore('progress', {
  state: () => ({
    progress: cloneDefaultProgress(),
    loadedEmail: '',
    loadedUserId: '',
    isLoading: false,
    syncPending: false,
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
    }
  },
  actions: {
    refreshDerivedState() {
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
    },
    normalizeProgress(progress) {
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
      this.refreshDerivedState()
      return this.progress
    },
    async loadUserProgress(identity = null) {
      const authStore = useAuthStore()
      const resolvedIdentity = resolveIdentity(identity, authStore.user)

      this.isLoading = true
      this.loadedEmail = String(resolvedIdentity.email || '').trim().toLowerCase()
      this.loadedUserId = resolvedIdentity.userId || ''
      this.lastError = ''

      try {
        if (!resolvedIdentity.userId && !resolvedIdentity.email) {
          return null
        }

        if (!isBackendConfigured()) {
          throw new Error('Google Sheets backend is not configured.')
        }

        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          throw new Error('Connection lost. Unable to load progress from Google Sheets.')
        }

        const response = await getUserProgress(resolvedIdentity)

        if (response.appState || response.progress) {
          this.normalizeProgress(response.appState || response.progress)
        } else {
          this.progress = cloneDefaultProgress()
        }

        if (response.finalSummary) {
          this.summaryCache = response.finalSummary
        }

        this.lastSyncedAt = response.updatedAt || new Date().toISOString()
        this.syncPending = false
        return response
      } catch (error) {
        this.lastError = error.message || 'Unable to load progress from Google Sheets.'
        return null
      } finally {
        this.isLoading = false
      }
    },
    async loadFinalSummary(identity = null) {
      const authStore = useAuthStore()
      const resolvedIdentity = resolveIdentity(identity, authStore.user)

      if (!resolvedIdentity.userId && !resolvedIdentity.email) {
        return this.summaryCache || this.progress.finalResult
      }

      if (!isGoogleSheetsAvailable()) {
        return this.summaryCache || this.progress.finalResult
      }

      try {
        const response = await getFinalSummary(resolvedIdentity)

        if (response.finalSummary) {
          this.summaryCache = response.finalSummary
        }

        return response.finalSummary || this.summaryCache || this.progress.finalResult
      } catch (error) {
        this.lastError = error.message || 'Unable to load the final summary.'
        return this.summaryCache || this.progress.finalResult
      }
    },
    getQuestStatus(questId) {
      const quest = getQuestById(questId)
      const record = this.progress.quests[questId]

      if (!quest || !record) {
        return 'Locked'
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
      const quest = getQuestById(questId)
      return buildQuestProgressValue(quest, record, {
        isEndQuestUnlocked: this.isEndQuestUnlocked,
        completedStages: this.progress.journeySummary.completedStages,
        totalStages: this.progress.journeySummary.totalStages
      })
    },
    isQuestUnlocked(questId) {
      const quest = getQuestById(questId)

      if (!quest) {
        return false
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
      const record = this.progress.quests[questId]

      if (!record || record.started) {
        return
      }

      record.started = true
      record.startedAt = new Date().toISOString()
      this.progress.overallStatus = 'IN_PROGRESS'
      this.refreshDerivedState()
      this.syncPending = true
      await this.syncProgress()
    },
    async saveQuestCheckpoint(questId, answer) {
      const record = this.progress.quests[questId]

      if (!record || record.completed) {
        return
      }

      record.started = true
      record.answer = answer
      record.startedAt = record.startedAt || new Date().toISOString()
      this.progress.overallStatus = 'IN_PROGRESS'
      this.refreshDerivedState()
      this.syncPending = true
      await this.syncProgress()
    },
    async completeQuest(questId, answer, options = {}) {
      const record = this.progress.quests[questId]

      if (!record) {
        return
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
      this.syncPending = true
      await this.syncProgress()
    },
    async recordAttempt(questId, answer) {
      const record = this.progress.quests[questId]

      if (!record) {
        return
      }

      record.started = true
      record.startedAt = record.startedAt || new Date().toISOString()
      record.answer = answer
      record.attempts += 1
      this.progress.overallStatus = 'IN_PROGRESS'
      this.refreshDerivedState()
      this.syncPending = true
      await this.syncProgress()
    },
    async markJourneyPassed() {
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
        summary: this.progress.journeySummary
      }

      this.progress.overallStatus = 'PASSED'
      this.progress.completedAt = completedAt
      this.refreshDerivedState()
      this.syncPending = true

      await this.syncProgress()
      await this.loadFinalSummary()
    },
    async syncProgress(identity = null) {
      const authStore = useAuthStore()
      const resolvedIdentity = resolveIdentity(identity, authStore.user)

      if (!resolvedIdentity.email && !resolvedIdentity.userId) {
        return false
      }

      this.loadedEmail = String(resolvedIdentity.email || '').trim().toLowerCase()
      this.loadedUserId = resolvedIdentity.userId || this.loadedUserId
      this.progress.lastUpdatedAt = new Date().toISOString()
      this.progress.scores.lastUpdated = this.progress.lastUpdatedAt
      this.refreshDerivedState()

      if (!isBackendConfigured()) {
        this.lastError = 'Google Sheets backend is not configured.'
        this.syncPending = true
        return false
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        this.lastError = 'Connection lost. Current changes are waiting to save to Google Sheets.'
        this.syncPending = true
        return false
      }

      try {
        await syncUserJourney(authStore.user || resolvedIdentity, this.progress)
        this.lastSyncedAt = new Date().toISOString()
        this.lastError = ''
        this.syncPending = false

        if (this.progress.overallStatus === 'PASSED') {
          await this.loadFinalSummary(resolvedIdentity)
        }

        return true
      } catch (error) {
        this.lastError = error.message || 'Unable to sync progress to Google Sheets.'
        this.syncPending = true
        return false
      }
    },
    resetProgress() {
      this.progress = cloneDefaultProgress()
      this.loadedEmail = ''
      this.loadedUserId = ''
      this.isLoading = false
      this.syncPending = false
      this.lastError = ''
      this.lastSyncedAt = ''
      this.summaryCache = null
    }
  }
})
