import { reactive } from 'vue'
import { requestAction } from '@/services/api/client'
import { loadQuestContentCache, saveQuestContentCache } from '@/services/offline/questContentCache'
import {
  resolveQuestionPoints,
  resolveQuestionQuizType,
  hasQuestionCorrectAnswer
} from '@/services/quizProgression'

const DEFAULT_SECTION_NAME = 'main'

function toTextValue(value) {
  return value === undefined || value === null ? '' : String(value)
}

function toTrimmedText(value) {
  return toTextValue(value).trim()
}

function toBoolean(value, fallback = false) {
  const normalizedValue = toTrimmedText(value).toLowerCase()

  if (!normalizedValue) {
    return fallback
  }

  return ['true', 'yes', '1', 'required'].includes(normalizedValue)
}

function toNumber(value, fallback = 0) {
  const parsedValue = Number(toTrimmedText(value))
  return Number.isFinite(parsedValue) ? parsedValue : fallback
}

function looksLikeJson(value) {
  const normalizedValue = toTrimmedText(value)
  return (
    (normalizedValue.startsWith('{') && normalizedValue.endsWith('}')) ||
    (normalizedValue.startsWith('[') && normalizedValue.endsWith(']'))
  )
}

function parseJsonValue(value, fallback = null) {
  if (!looksLikeJson(value)) {
    return fallback
  }

  try {
    return JSON.parse(toTrimmedText(value))
  } catch (error) {
    return fallback
  }
}

function parsePossibleAnswers(value) {
  const normalizedValue = toTrimmedText(value)

  if (!normalizedValue) {
    return []
  }

  const parsedJson = parseJsonValue(normalizedValue, null)

  if (Array.isArray(parsedJson)) {
    return parsedJson.map((item) => toTrimmedText(item)).filter(Boolean)
  }

  if (normalizedValue.includes('\n')) {
    return normalizedValue
      .split('\n')
      .map((item) => item.replace(/^\s*[-*]\s*/, '').trim())
      .filter(Boolean)
  }

  if (normalizedValue.includes('|')) {
    return normalizedValue
      .split('|')
      .map((item) => item.trim())
      .filter(Boolean)
  }

  return normalizedValue
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function normalizeSectionName(value) {
  const normalizedValue = toTrimmedText(value)
  return normalizedValue || DEFAULT_SECTION_NAME
}

function formatSectionLabel(value) {
  const normalizedValue = normalizeSectionName(value)

  if (normalizedValue === DEFAULT_SECTION_NAME) {
    return 'Main'
  }

  return normalizedValue
    .split(/[-_\s]+/g)
    .filter(Boolean)
    .map((token) => token.charAt(0).toUpperCase() + token.slice(1))
    .join(' ')
}

function resolveQuestionInputType(questionType) {
  switch (toTrimmedText(questionType)) {
    case 'multiple_choice':
    case 'true_false':
      return 'radio'
    case 'essay':
    case 'long_answer':
    case 'reflection':
    case 'discussion':
      return 'textarea'
    case 'computed_response':
    case 'short_answer':
    default:
      return 'text'
  }
}

function normalizeCorrectAnswer(value) {
  const parsedJson = parseJsonValue(value, null)
  return parsedJson === null ? toTrimmedText(value) : parsedJson
}

function resolveQuestionFlags(row, questionType) {
  const inputMode = toTrimmedText(row.inputMode || row.input_mode)
  const answerFormat = toTrimmedText(row.answerFormat || row.answer_format)
  const normalizedType = toTrimmedText(questionType)
  const isMathEnabled =
    inputMode.toLowerCase() === 'math' ||
    answerFormat.toLowerCase() === 'math_expression' ||
    normalizedType === 'computed_response'

  return {
    inputMode,
    answerFormat,
    isMathEnabled
  }
}

function isQuestionAutoGradable(question) {
  if (question.quizType === 'essay') {
    return false
  }

  return hasQuestionCorrectAnswer(question)
}

function buildQuestionRecord(row, index) {
  const questionType = toTrimmedText(row.questionType || row.question_type).toLowerCase()
  const flags = resolveQuestionFlags(row, questionType)
  const possibleAnswers = parsePossibleAnswers(row.possibleAnswers || row.possible_answers)
  const correctAnswerRaw = toTrimmedText(row.correctAnswer || row.correct_answer)
  const configuredPoints = Math.max(0, toNumber(row.points, 1))
  const baseQuestion = {
    questId: toTrimmedText(row.questId || row.quest_id),
    questSlug: toTrimmedText(row.questSlug || row.quest_slug),
    sectionName: normalizeSectionName(row.sectionName || row.section_name),
    activityType: toTrimmedText(row.activityType || row.activity_type).toLowerCase(),
    questionId: toTrimmedText(row.questionId || row.question_id) || `question-${index + 1}`,
    order: toNumber(row.order, index + 1),
    questionType,
    question: toTrimmedText(row.question),
    promptText: toTrimmedText(row.promptText || row.prompt_text),
    possibleAnswers,
    correctAnswerRaw,
    correctAnswer: normalizeCorrectAnswer(correctAnswerRaw),
    explanation: toTrimmedText(row.explanation),
    configuredPoints,
    required: toBoolean(row.required, true),
    sourceNotes: toTrimmedText(row.sourceNotes || row.source_notes),
    inputMode: flags.inputMode,
    answerFormat: flags.answerFormat,
    isMathEnabled: flags.isMathEnabled,
    renderType: resolveQuestionInputType(questionType),
    quizType: toTrimmedText(row.quizType || row.quiz_type),
    progressionGate:
      row.progressionGate ??
      row.progression_gate ??
      row.gatesProgression ??
      row.gates_progression ??
      ''
  }
  const quizType = resolveQuestionQuizType(baseQuestion)

  return {
    ...baseQuestion,
    quizType,
    points: resolveQuestionPoints({
      ...baseQuestion,
      quizType
    })
  }
}

function buildQuestDefinition(questId, records) {
  const sortedRecords = [...records].sort((left, right) => {
    if (left.order !== right.order) {
      return left.order - right.order
    }

    return left.questionId.localeCompare(right.questionId)
  })

  const sectionMap = new Map()

  sortedRecords.forEach((question, index) => {
    const sectionKey = question.sectionName

    if (!sectionMap.has(sectionKey)) {
      sectionMap.set(sectionKey, {
        id: sectionKey,
        key: sectionKey,
        title: formatSectionLabel(sectionKey),
        order: question.order,
        promptText: question.promptText,
        questions: []
      })
    }

    const section = sectionMap.get(sectionKey)
    section.order = Math.min(section.order, question.order)

    if (!section.promptText && question.promptText) {
      section.promptText = question.promptText
    }

    section.questions.push({
      ...question,
      key: question.questionId,
      number: index + 1,
      autoGradable: false
    })
  })

  const sections = [...sectionMap.values()]
    .sort((left, right) => left.order - right.order)
    .map((section) => ({
      ...section,
      questions: section.questions.map((question) => ({
        ...question,
        autoGradable: isQuestionAutoGradable(question)
      }))
    }))

  const questions = sections.flatMap((section) => section.questions)
  const autoGradableQuestions = questions.filter((question) => question.autoGradable)
  const totalPoints = autoGradableQuestions.reduce((sum, question) => sum + question.points, 0)

  return {
    questId,
    questSlug: questions[0]?.questSlug || '',
    sections,
    questions,
    totalQuestions: questions.length,
    totalPoints,
    autoGradableCount: autoGradableQuestions.length
  }
}

function groupQuestRows(rows) {
  return rows.reduce((result, row, index) => {
    const question = buildQuestionRecord(row, index)

    if (!question.questId || !question.question) {
      return result
    }

    if (!result[question.questId]) {
      result[question.questId] = []
    }

    result[question.questId].push(question)
    return result
  }, {})
}

async function fetchQuestContentRows() {
  const response = await requestAction('getQuestContent')
  return Array.isArray(response.items) ? response.items : []
}

export const SHEET_BACKED_QUEST_IDS = ['quest-1', 'quest-2', 'quest-4', 'quest-5', 'quest-6']

export function isSheetBackedQuest(questId) {
  return SHEET_BACKED_QUEST_IDS.includes(String(questId || '').trim())
}

function applyRowsToState(rows) {
  const groupedRows = groupQuestRows(rows)
  return Object.entries(groupedRows).reduce((result, [questId, records]) => {
    result[questId] = buildQuestDefinition(questId, records)
    return result
  }, {})
}

export const questContentState = reactive({
  loaded: false,
  loadedFromCache: false,
  isLoading: false,
  lastError: '',
  updatedAt: '',
  byQuest: {},
  loadPromise: null,
  staleRefreshInFlight: false,
  offlineBlocked: false
})

async function refreshQuestContentFromNetwork() {
  if (questContentState.staleRefreshInFlight) {
    return questContentState.byQuest
  }

  questContentState.staleRefreshInFlight = true

  try {
    const rows = await fetchQuestContentRows()
    const nextByQuest = applyRowsToState(rows)

    questContentState.byQuest = nextByQuest
    questContentState.loaded = true
    questContentState.loadedFromCache = false
    questContentState.offlineBlocked = false
    questContentState.updatedAt = new Date().toISOString()
    questContentState.lastError = ''

    await saveQuestContentCache({
      items: rows,
      fetchedAt: questContentState.updatedAt,
      source: 'sheet'
    })

    return nextByQuest
  } catch (error) {
    questContentState.lastError = error.message || 'Unable to refresh quest content from Google Sheets.'
    return questContentState.byQuest
  } finally {
    questContentState.staleRefreshInFlight = false
  }
}

export async function loadQuestContent(force = false) {
  if (questContentState.loadPromise && !force) {
    return questContentState.loadPromise
  }

  if (questContentState.loaded && !force) {
    return questContentState.byQuest
  }

  const online = typeof navigator === 'undefined' || navigator.onLine
  questContentState.offlineBlocked = false
  questContentState.lastError = ''

  const cached = !force ? await loadQuestContentCache() : null

  if (cached?.items?.length) {
    const nextByQuest = applyRowsToState(cached.items)
    questContentState.byQuest = nextByQuest
    questContentState.loaded = true
    questContentState.loadedFromCache = true
    questContentState.updatedAt = cached.fetchedAt || new Date().toISOString()
    questContentState.lastError = ''

    if (online) {
      void refreshQuestContentFromNetwork()
    }

    return questContentState.byQuest
  }

  if (!online) {
    questContentState.loaded = false
    questContentState.loadedFromCache = false
    questContentState.offlineBlocked = true
    questContentState.lastError =
      'This chapter is not downloaded yet. Reconnect and open Install App on the dashboard to prepare offline use first.'
    return questContentState.byQuest
  }

  questContentState.isLoading = true

  questContentState.loadPromise = fetchQuestContentRows()
    .then(async (rows) => {
      const nextByQuest = applyRowsToState(rows)

      questContentState.byQuest = nextByQuest
      questContentState.loaded = true
      questContentState.loadedFromCache = false
      questContentState.offlineBlocked = false
      questContentState.updatedAt = new Date().toISOString()

      await saveQuestContentCache({
        items: rows,
        fetchedAt: questContentState.updatedAt,
        source: 'sheet'
      })

      return nextByQuest
    })
    .catch((error) => {
      questContentState.lastError =
        error.message || 'Unable to load quest content from Google Sheets.'
      throw error
    })
    .finally(() => {
      questContentState.isLoading = false
      questContentState.loadPromise = null
    })

  return questContentState.loadPromise
}

export async function ensureQuestContentLoaded() {
  return loadQuestContent(false)
}

export function getQuestContentDefinition(questId) {
  return questContentState.byQuest[String(questId || '').trim()] || null
}

export function getAllQuestContentDefinitions() {
  return questContentState.byQuest
}

export function buildQuestSolutionFromContent(questId) {
  const definition = getQuestContentDefinition(questId)

  if (!definition) {
    return null
  }

  const sections = definition.sections
    .map((section) => {
      const lines = section.questions.reduce((result, question) => {
        const displayAnswer =
          question.correctAnswer && typeof question.correctAnswer === 'object'
            ? toTrimmedText(question.correctAnswer.displayAnswer || question.correctAnswer.summary)
            : toTrimmedText(question.correctAnswer)

        if (displayAnswer) {
          result.push(`${question.question} Answer: ${displayAnswer}`)
        }

        if (question.explanation) {
          result.push(question.explanation)
        }

        return result
      }, [])

      if (!lines.length) {
        return null
      }

      return {
        title: section.title,
        lines
      }
    })
    .filter(Boolean)

  if (!sections.length) {
    return null
  }

  return {
    eyebrow: 'Correct Answers',
    title: 'Sheet-based solution guide',
    description: 'This review block is generated from the current Google Sheets quest content.',
    sections
  }
}
