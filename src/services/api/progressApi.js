import { MAIN_QUESTS, QUESTS, getQuestById } from '@/services/questCatalog'
import { requestAction } from './client'

const PROGRESS_FIELD_MAP = {
  'quest-1': 'quest1Status',
  'quest-2': 'quest2Status',
  'quest-3': 'quest3Status',
  'quest-4': 'quest4Status',
  'quest-5': 'quest5Status',
  'quest-6': 'quest6Status',
  'end-quest': 'endQuestStatus'
}

const SCORE_FIELD_MAP = {
  'quest-1': 'quest1Score',
  'quest-2': 'quest2Score',
  'quest-4': 'quest4Score',
  'quest-5': 'quest5Score',
  'quest-6': 'quest6Score'
}

function resolveUserId(user = {}) {
  return user.userId || user.id || ''
}

function toSheetStatus(progress, questId) {
  const record = progress?.quests?.[questId]

  if (!record) {
    return 'Locked'
  }

  if (record.completed || record.passed) {
    return 'Completed'
  }

  if (record.started) {
    return 'In Progress'
  }

  const quest = getQuestById(questId)
  if (quest?.order === 1) {
    return 'Unlocked'
  }

  return 'Locked'
}

function deriveCurrentQuest(progress) {
  const nextMainQuest = MAIN_QUESTS.find((quest) => !progress?.quests?.[quest.id]?.completed)

  if (nextMainQuest) {
    return nextMainQuest.id
  }

  if (!progress?.quests?.['end-quest']?.completed) {
    return 'end-quest'
  }

  return 'summary'
}

function buildProgressSheetPayload(user, progress) {
  const userId = resolveUserId(user)

  return {
    userId,
    quest1Status: toSheetStatus(progress, 'quest-1'),
    quest2Status: toSheetStatus(progress, 'quest-2'),
    quest3Status: toSheetStatus(progress, 'quest-3'),
    quest4Status: toSheetStatus(progress, 'quest-4'),
    quest5Status: toSheetStatus(progress, 'quest-5'),
    quest6Status: toSheetStatus(progress, 'quest-6'),
    endQuestStatus: toSheetStatus(progress, 'end-quest'),
    overallStatus: progress?.overallStatus || 'NOT_STARTED',
    currentQuest: deriveCurrentQuest(progress),
    lastUpdated: progress?.lastUpdatedAt || new Date().toISOString()
  }
}

function buildScoresSheetPayload(user, progress) {
  const userId = resolveUserId(user)
  const scores = progress?.scores || {}

  return {
    userId,
    quest1Score: scores.quest1Score || 0,
    quest2Score: scores.quest2Score || 0,
    quest4Score: scores.quest4Score || 0,
    quest5Score: scores.quest5Score || 0,
    quest6Score: scores.quest6Score || 0,
    totalScore: scores.totalScore || 0,
    passed: scores.passed ? 'YES' : 'NO',
    lastUpdated: scores.lastUpdated || progress?.lastUpdatedAt || new Date().toISOString()
  }
}

function toResponseRows(quest, savedAnswer) {
  if (!quest || !savedAnswer) {
    return []
  }

  if (quest.id === 'quest-3') {
    return [
      {
        questionKey: 'scenesRead',
        question: 'Scenes read',
        answer: `${savedAnswer.scenesRead || savedAnswer.currentScene || 0}/3`
      },
      {
        questionKey: 'lessonRead',
        question: 'Lesson completion',
        answer: savedAnswer.lessonRead ? 'Discussion quest completed.' : 'Lesson not finished yet.'
      },
      {
        questionKey: 'finalHall',
        question: 'Final scene reached',
        answer: savedAnswer.finalHall || 'Not finished yet.'
      }
    ]
  }

  if (quest.id === 'end-quest') {
    return [
      {
        questionKey: 'finalStatus',
        question: 'Final status',
        answer: savedAnswer.finalStatus || 'PASSED'
      }
    ]
  }

  if (typeof savedAnswer !== 'object' || Array.isArray(savedAnswer)) {
    return [
      {
        questionKey: 'response',
        question: quest.task?.prompt || quest.title,
        answer: String(savedAnswer)
      }
    ]
  }

  return (quest.task?.fields || [])
    .map((field) => ({
      questionKey: field.key,
      question: field.label,
      answer: String(savedAnswer[field.key] || '').trim()
    }))
    .filter((row) => row.answer)
}

function buildCompletedQuestPayloads(user, progress) {
  const userId = resolveUserId(user)

  return QUESTS.filter((quest) => progress?.quests?.[quest.id]?.completed).map((quest) => ({
    quest,
    markPayload: {
      userId,
      questName: quest.title,
      questId: quest.id,
      status: 'Completed',
      overallStatus: progress?.overallStatus || 'IN_PROGRESS',
      currentQuest: deriveCurrentQuest(progress),
      lastUpdated: progress?.lastUpdatedAt || new Date().toISOString()
    },
    answerPayload: {
      userId,
      questName: quest.title,
      questId: quest.id,
      answers: toResponseRows(quest, progress?.quests?.[quest.id]?.answer)
    }
  }))
}

export async function getUserProgress(identity) {
  const payload =
    typeof identity === 'string'
      ? { email: identity }
      : { userId: resolveUserId(identity), email: identity?.email || '' }

  return requestAction('getUserProgress', payload)
}

export async function saveQuestProgress(payload) {
  return requestAction('saveQuestProgress', payload)
}

export async function saveQuestScore(payload) {
  return requestAction('saveQuestScore', payload)
}

export async function submitQuestAnswers(payload) {
  return requestAction('submitQuestAnswers', payload)
}

export async function markQuestComplete(payload) {
  return requestAction('markQuestComplete', payload)
}

export async function syncUserJourney(user, progress) {
  const progressPayload = buildProgressSheetPayload(user, progress)
  const scorePayload = buildScoresSheetPayload(user, progress)
  const completedQuestPayloads = buildCompletedQuestPayloads(user, progress)

  await saveQuestProgress(progressPayload)
  await saveQuestScore(scorePayload)

  for (const item of completedQuestPayloads) {
    await markQuestComplete(item.markPayload)

    if (item.answerPayload.answers.length) {
      await submitQuestAnswers(item.answerPayload)
    }
  }

  return {
    progressPayload,
    scorePayload
  }
}

export { PROGRESS_FIELD_MAP, SCORE_FIELD_MAP }
