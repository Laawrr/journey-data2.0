function toTextValue(value) {
  return value === undefined || value === null ? '' : String(value)
}

function normalizeToken(value) {
  return toTextValue(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

function parseBooleanConfig(value) {
  const normalizedValue = normalizeToken(value)

  if (!normalizedValue) {
    return null
  }

  if (['true', 'yes', '1', 'required', 'gate', 'gated'].includes(normalizedValue)) {
    return true
  }

  if (['false', 'no', '0', 'optional', 'practice', 'review', 'ungated'].includes(normalizedValue)) {
    return false
  }

  return null
}

function getActivityTokens(value) {
  return toTextValue(value)
    .split(/[|,;/]+/g)
    .map((token) => normalizeToken(token))
    .filter(Boolean)
}

const ESSAY_QUESTION_TYPES = new Set(['essay', 'long_answer', 'reflection', 'discussion'])
const GRADED_QUESTION_TYPES = new Set(['multiple_choice', 'true_false', 'computed_response'])
const ESSAY_TOKENS = new Set([
  'essay',
  'manual',
  'manual_check',
  'completion',
  'completion_only',
  'open_response',
  'open_ended',
  'ungraded'
])
const GRADED_TOKENS = new Set([
  'graded',
  'auto_graded',
  'autograded',
  'scored',
  'point_based'
])
const GATED_TOKENS = new Set(['gate', 'gated', 'progression', 'checkpoint'])
const NON_GATED_TOKENS = new Set(['optional', 'practice', 'review', 'ungated', 'no_gate'])

export function hasQuestionCorrectAnswer(question = {}) {
  if (Array.isArray(question.correctAnswer)) {
    return question.correctAnswer.some((item) => toTextValue(item).trim())
  }

  if (
    question.correctAnswer &&
    typeof question.correctAnswer === 'object' &&
    !Array.isArray(question.correctAnswer)
  ) {
    return Object.keys(question.correctAnswer).length > 0
  }

  return toTextValue(question.correctAnswerRaw ?? question.correctAnswer).trim().length > 0
}

export function resolveQuestionQuizType(question = {}) {
  const explicitQuizType = normalizeToken(question.quizType || question.quiz_type)

  if (explicitQuizType === 'essay') {
    return 'essay'
  }

  if (['graded', 'auto_graded', 'autograded', 'scored'].includes(explicitQuizType)) {
    return 'graded'
  }

  const activityTokens = getActivityTokens(question.activityType)

  if (activityTokens.some((token) => ESSAY_TOKENS.has(token))) {
    return 'essay'
  }

  if (activityTokens.some((token) => GRADED_TOKENS.has(token))) {
    return 'graded'
  }

  const questionType = normalizeToken(question.questionType)

  if (questionType === 'essay') {
    return 'essay'
  }

  if (hasQuestionCorrectAnswer(question)) {
    return 'graded'
  }

  if (GRADED_QUESTION_TYPES.has(questionType)) {
    return 'graded'
  }

  if (ESSAY_QUESTION_TYPES.has(questionType) || !questionType) {
    return 'essay'
  }

  return 'essay'
}

export function isEssayQuestion(question = {}) {
  return resolveQuestionQuizType(question) === 'essay'
}

export function resolveQuestionPoints(question = {}) {
  const rawPoints = Number(question.configuredPoints ?? question.points ?? 0)
  const safePoints = Number.isFinite(rawPoints) ? Math.max(0, rawPoints) : 0

  if (isEssayQuestion(question)) {
    return 0
  }

  return safePoints
}

export function isQuestionProgressionGate(question = {}, taskMode = '') {
  const explicitValue =
    parseBooleanConfig(
      question.progressionGate ??
        question.progression_gate ??
        question.gatesProgression ??
        question.gates_progression
    )

  if (explicitValue !== null) {
    return explicitValue
  }

  const activityTokens = getActivityTokens(question.activityType)

  if (activityTokens.some((token) => NON_GATED_TOKENS.has(token))) {
    return false
  }

  if (activityTokens.some((token) => GATED_TOKENS.has(token))) {
    return true
  }

  return normalizeToken(taskMode) === 'form' ? Boolean(question.required) : false
}

export function getQuestionProgressionRule(question = {}, taskMode = '') {
  const quizType = resolveQuestionQuizType(question)
  const gatesProgression = isQuestionProgressionGate(question, taskMode)

  return {
    quizType,
    points: resolveQuestionPoints(question),
    gatesProgression,
    requiresAnswer: gatesProgression,
    requiresCorrectAnswer: gatesProgression && quizType !== 'essay',
    hasAnswerKey: hasQuestionCorrectAnswer(question)
  }
}
