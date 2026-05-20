import { getQuestById } from './questCatalog'
import { areMathValuesEquivalent, evaluateMathExpression, formatMathPreviewValue } from './mathExpressions'
import { getQuestContentDefinition } from './questContent'
import { getQuestionProgressionRule, isEssayQuestion } from './quizProgression'

function toTextValue(value) {
  return value === undefined || value === null ? '' : String(value)
}

function normalizeText(value) {
  return toTextValue(value).trim()
}

function normalizeCompactText(value) {
  return normalizeText(value).toLowerCase().replace(/\s+/g, ' ')
}

function buildTemplate(questions = []) {
  return questions.reduce((result, question) => {
    result[question.key] = ''
    return result
  }, {})
}

function getResolvedTaskContent(quest, explicitTaskContent = null) {
  if (explicitTaskContent?.questions?.length) {
    return explicitTaskContent
  }

  return getQuestContentDefinition(quest?.id)
}

function hasSubmissionValue(value) {
  if (Array.isArray(value)) {
    return value.length > 0
  }

  if (value && typeof value === 'object') {
    return Object.entries(value).some(
      ([key, item]) => !['assessmentResult', 'gradingResult'].includes(key) && hasSubmissionValue(item)
    )
  }

  return normalizeText(value).length > 0
}

function isStructuredRule(rule) {
  return Boolean(rule && typeof rule === 'object' && !Array.isArray(rule))
}

function formatExactAnswerDisplay(value) {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeText(item)).filter(Boolean).join(' / ')
  }

  if (value && typeof value === 'object') {
    return normalizeText(value.displayAnswer || value.summary || '')
  }

  return normalizeText(value)
}

function formatQuestionAnswer(question, value) {
  const normalizedValue = normalizeText(value)

  if (!normalizedValue) {
    return 'No answer'
  }

  if (!question?.isMathEnabled) {
    return normalizedValue
  }

  const evaluatedValue = evaluateMathExpression(normalizedValue)

  if (!evaluatedValue.valid) {
    return normalizedValue
  }

  const formattedMathValue = formatMathPreviewValue(evaluatedValue.value)
  return normalizedValue === formattedMathValue
    ? formattedMathValue
    : `${normalizedValue} (= ${formattedMathValue})`
}

function evaluateKeywordRule(userValue, rule) {
  const normalizedValue = normalizeCompactText(userValue)
  const minLength = Number(rule.minLength || 0)

  if (normalizedValue.length < minLength) {
    return false
  }

  if (Array.isArray(rule.groups) && rule.groups.length) {
    return rule.groups.every((group) =>
      (group || []).some((keyword) => normalizedValue.includes(normalizeCompactText(keyword)))
    )
  }

  if (Array.isArray(rule.keywordsAll) && rule.keywordsAll.length) {
    return rule.keywordsAll.every((keyword) => normalizedValue.includes(normalizeCompactText(keyword)))
  }

  if (Array.isArray(rule.keywords) && rule.keywords.length) {
    return rule.keywords.some((keyword) => normalizedValue.includes(normalizeCompactText(keyword)))
  }

  return false
}

function parseDatasetValues(value) {
  return normalizeText(value)
    .split(/[\s,;\n]+/g)
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => Number(token))
    .filter((token) => Number.isFinite(token))
}

function getDatasetMedian(values) {
  if (!values.length) {
    return NaN
  }

  const sortedValues = [...values].sort((left, right) => left - right)
  const middleIndex = Math.floor(sortedValues.length / 2)

  if (sortedValues.length % 2 === 1) {
    return sortedValues[middleIndex]
  }

  return (sortedValues[middleIndex - 1] + sortedValues[middleIndex]) / 2
}

function evaluateDatasetRule(userValue, rule) {
  const datasetValues = parseDatasetValues(userValue)
  const minCount = Number(rule.minCount || 0)

  if (!datasetValues.length || datasetValues.length < minCount) {
    return false
  }

  const meanValue = datasetValues.reduce((sum, value) => sum + value, 0) / datasetValues.length
  const medianValue = getDatasetMedian(datasetValues)
  const datasetRule = normalizeCompactText(rule.rule || rule.condition)

  switch (datasetRule) {
    case 'mean_gt_median':
      return meanValue > medianValue
    case 'mean_gte_median':
      return meanValue >= medianValue
    case 'mean_lt_median':
      return meanValue < medianValue
    case 'mean_lte_median':
      return meanValue <= medianValue
    default:
      return false
  }
}

function evaluateStructuredAnswer(question, userValue, rule) {
  const normalizedUserValue = normalizeText(userValue)
  const ruleType = normalizeCompactText(rule.type)

  if (!normalizedUserValue) {
    return false
  }

  switch (ruleType) {
    case 'math_expression':
      return areMathValuesEquivalent(normalizedUserValue, rule.value)
    case 'exact':
      return normalizeCompactText(normalizedUserValue) === normalizeCompactText(rule.value)
    case 'any_of':
      return (rule.values || []).some(
        (candidate) => normalizeCompactText(normalizedUserValue) === normalizeCompactText(candidate)
      )
    case 'dataset_condition':
      return evaluateDatasetRule(normalizedUserValue, rule)
    case 'keywords_all':
      return evaluateKeywordRule(normalizedUserValue, {
        ...rule,
        keywordsAll: rule.keywords || rule.keywordsAll
      })
    case 'keyword_groups':
      return evaluateKeywordRule(normalizedUserValue, rule)
    case 'keywords_any':
    default:
      return evaluateKeywordRule(normalizedUserValue, rule)
  }
}

function evaluateQuestionAnswer(question, answer) {
  const normalizedAnswer = normalizeText(answer)
  const questionResultBase = {
    prompt: question.question,
    sectionTitle: question.sectionName,
    userAnswer: formatQuestionAnswer(question, answer),
    correctAnswer: '',
    explanation: question.explanation || ''
  }

  if (!question.required && !normalizedAnswer) {
    return {
      answered: false,
      correct: true,
      pointsEarned: 0,
      pointsPossible: question.points,
      questionResult: null
    }
  }

  if (!normalizedAnswer) {
    return {
      answered: false,
      correct: false,
      pointsEarned: 0,
      pointsPossible: question.points,
      questionResult: null
    }
  }

  if (isEssayQuestion(question)) {
    return {
      answered: true,
      correct: true,
      pointsEarned: 0,
      pointsPossible: 0,
      questionResult: null
    }
  }

  let isCorrect = false
  const correctAnswer = question.correctAnswer

  if (question.isMathEnabled) {
    isCorrect = areMathValuesEquivalent(normalizedAnswer, correctAnswer)
  } else if (Array.isArray(correctAnswer)) {
    isCorrect = correctAnswer.some(
      (candidate) => normalizeCompactText(normalizedAnswer) === normalizeCompactText(candidate)
    )
  } else if (isStructuredRule(correctAnswer)) {
    isCorrect = evaluateStructuredAnswer(question, normalizedAnswer, correctAnswer)
  } else {
    isCorrect = normalizeCompactText(normalizedAnswer) === normalizeCompactText(correctAnswer)
  }

  return {
    answered: true,
    correct: isCorrect,
    pointsEarned: isCorrect ? question.points : 0,
    pointsPossible: question.points,
    questionResult: {
      ...questionResultBase,
      correct: isCorrect,
      correctAnswer: formatExactAnswerDisplay(correctAnswer)
    }
  }
}

function buildEvaluationMessage(quest, result, hasManualOnlyQuestions, hasAutoGradableQuestions) {
  if (!result.isValid) {
    return result.message
  }

  if (quest?.task?.mode === 'assessment') {
    if (!hasAutoGradableQuestions) {
      return result.passed
        ? 'Final check complete. Your responses were submitted.'
        : 'Submit every required response before finishing the final check.'
    }

    return result.passed
      ? `Final check complete. You scored ${result.correctCount}/${result.totalQuestions} (${result.scorePercent}%).`
      : `You scored ${result.correctCount}/${result.totalQuestions} (${result.scorePercent}%). Read the notes and try again.`
  }

  if (result.passed) {
    if (hasManualOnlyQuestions) {
      return quest?.completionText || 'Chapter complete. Your answers were saved.'
    }

    return quest?.completionText || 'Chapter complete. You cleared every required question.'
  }

  return 'Perfect the answer to complete the chapter.'
}

export function createSubmissionTemplate(quest, taskContent = null) {
  const resolvedTaskContent = getResolvedTaskContent(quest, taskContent)
  return buildTemplate(resolvedTaskContent?.questions || [])
}

export function normalizeSubmission(quest, savedAnswer, taskContent = null) {
  const resolvedTaskContent = getResolvedTaskContent(quest, taskContent)
  const template = createSubmissionTemplate(quest, resolvedTaskContent)

  if (!savedAnswer || typeof savedAnswer !== 'object' || Array.isArray(savedAnswer)) {
    const legacyValue = normalizeText(savedAnswer)
    const questions = resolvedTaskContent?.questions || []

    if (legacyValue && questions.length === 1) {
      return {
        ...template,
        [questions[0].key]: legacyValue
      }
    }

    return template
  }

  return {
    ...template,
    ...savedAnswer
  }
}

export function evaluateQuestSubmission(quest, taskContent, submission) {
  const resolvedTaskContent = getResolvedTaskContent(quest, taskContent)

  if (!quest) {
    return {
      passed: false,
      isValid: false,
      message: 'Quest data is unavailable.'
    }
  }

  if (!resolvedTaskContent?.questions?.length) {
    return {
      passed: false,
      isValid: false,
      message: 'This quest is not available because its Google Sheets question content is missing.'
    }
  }

  const normalizedSubmission = normalizeSubmission(quest, submission, resolvedTaskContent)
  const requiredQuestions = resolvedTaskContent.questions.filter((question) => question.required)
  const progressionQuestions = resolvedTaskContent.questions.filter((question) =>
    getQuestionProgressionRule(question, quest?.task?.mode).gatesProgression
  )
  const gatedGradedQuestions = progressionQuestions.filter((question) => !isEssayQuestion(question))
  const gatedEssayQuestions = progressionQuestions.filter((question) => isEssayQuestion(question))
  const invalidGatedQuestions = gatedGradedQuestions.filter((question) => !question.autoGradable)
  const invalidPointBasedQuestions = resolvedTaskContent.questions.filter(
    (question) => question.points > 0 && !question.autoGradable
  )

  if (requiredQuestions.some((question) => !hasSubmissionValue(normalizedSubmission[question.key]))) {
    return {
      passed: false,
      isValid: false,
      message: 'Complete every required response before submitting.'
    }
  }

  if (invalidGatedQuestions.length) {
    return {
      passed: false,
      isValid: false,
      message: 'This activity has a scored progression question without a valid answer key yet.'
    }
  }

  if (invalidPointBasedQuestions.length) {
    return {
      passed: false,
      isValid: false,
      message: 'This activity has a point-based question without a valid answer key yet.'
    }
  }

  const questionResults = {}
  const questionEvaluations = {}
  const sectionScoreMap = {}
  const autoGradableQuestions = resolvedTaskContent.questions.filter((question) => question.autoGradable)
  const essayQuestions = resolvedTaskContent.questions.filter((question) => isEssayQuestion(question))
  const hasAutoGradableQuestions = autoGradableQuestions.length > 0

  let correctCount = 0
  let pointsEarned = 0
  let totalPoints = 0

  resolvedTaskContent.questions.forEach((question) => {
    const evaluation = evaluateQuestionAnswer(question, normalizedSubmission[question.key])
    questionEvaluations[question.key] = evaluation

    if (question.autoGradable) {
      totalPoints += evaluation.pointsPossible

      if (evaluation.correct) {
        correctCount += 1
      }

      pointsEarned += evaluation.pointsEarned

      sectionScoreMap[question.sectionName] = sectionScoreMap[question.sectionName] || {
        correctCount: 0,
        totalQuestions: 0
      }

      sectionScoreMap[question.sectionName].totalQuestions += 1

      if (evaluation.correct) {
        sectionScoreMap[question.sectionName].correctCount += 1
      }
    }

    if (evaluation.questionResult) {
      questionResults[question.key] = evaluation.questionResult
    }
  })

  const totalQuestions = hasAutoGradableQuestions ? autoGradableQuestions.length : 0
  const scorePercent =
    totalPoints > 0 ? Math.round((pointsEarned / totalPoints) * 100) : 0
  const passScore = quest?.task?.mode === 'assessment' ? Number(quest.task.passScore || 70) : 100
  const allGatedAutoGradableCorrect = gatedGradedQuestions.every(
    (question) => questionEvaluations[question.key]?.correct === true
  )
  const allGatedEssayQuestionsAnswered = gatedEssayQuestions.every(
    (question) => questionEvaluations[question.key]?.answered === true
  )
  const allEssayQuestionsAnswered = essayQuestions.every(
    (question) => !question.required || questionEvaluations[question.key]?.answered === true
  )

  const passed =
    quest?.task?.mode === 'assessment'
      ? hasAutoGradableQuestions
        ? scorePercent >= passScore && allEssayQuestionsAnswered
        : allEssayQuestionsAnswered
      : hasAutoGradableQuestions
        ? allGatedAutoGradableCorrect && allGatedEssayQuestionsAnswered
        : allGatedEssayQuestionsAnswered

  const sectionResults = resolvedTaskContent.sections
    .map((section) => {
      const sectionResult = sectionScoreMap[section.id]

      if (!sectionResult) {
        return null
      }

      return {
        id: section.id,
        title: section.title,
        correctCount: sectionResult.correctCount,
        totalQuestions: sectionResult.totalQuestions
      }
    })
    .filter(Boolean)

  const result = {
    correctCount: autoGradableQuestions.length ? correctCount : requiredQuestions.length,
    totalQuestions,
    pointsEarned,
    totalPoints,
    scorePercent,
    passScore,
    passed,
    scored: hasAutoGradableQuestions,
    sectionResults,
    questionResults,
    message: ''
  }

  const message = buildEvaluationMessage(quest, {
    ...result,
    isValid: true
  }, essayQuestions.length > 0 && autoGradableQuestions.length === 0, hasAutoGradableQuestions)

  result.message = message

  return {
    passed,
    isValid: true,
    message,
    result
  }
}

export function buildQuestAnswerKeyResult(quest, taskContent) {
  const resolvedTaskContent = getResolvedTaskContent(quest, taskContent)
  const questions = resolvedTaskContent?.questions || []
  const autoGradableQuestions = questions.filter((question) => question.autoGradable)
  const totalPoints = autoGradableQuestions.reduce((sum, question) => sum + question.points, 0)
  const questionResults = {}
  const sectionScoreMap = {}

  questions.forEach((question) => {
    const correctAnswer = formatExactAnswerDisplay(question.correctAnswer)

    questionResults[question.key] = {
      prompt: question.question,
      sectionTitle: question.sectionName,
      userAnswer: '',
      correct: true,
      correctAnswer,
      explanation: question.explanation || ''
    }

    if (question.autoGradable) {
      sectionScoreMap[question.sectionName] = sectionScoreMap[question.sectionName] || {
        correctCount: 0,
        totalQuestions: 0
      }
      sectionScoreMap[question.sectionName].correctCount += 1
      sectionScoreMap[question.sectionName].totalQuestions += 1
    }
  })

  const sectionResults = (resolvedTaskContent?.sections || [])
    .map((section) => {
      const sectionResult = sectionScoreMap[section.id]

      if (!sectionResult) {
        return null
      }

      return {
        id: section.id,
        title: section.title,
        correctCount: sectionResult.correctCount,
        totalQuestions: sectionResult.totalQuestions
      }
    })
    .filter(Boolean)

  return {
    correctCount: autoGradableQuestions.length,
    totalQuestions: autoGradableQuestions.length,
    pointsEarned: totalPoints,
    totalPoints,
    scorePercent: autoGradableQuestions.length ? 100 : 0,
    passScore: quest?.task?.mode === 'assessment' ? Number(quest.task.passScore || 70) : 100,
    passed: true,
    scored: autoGradableQuestions.length > 0,
    sectionResults,
    questionResults,
    message: 'Teacher preview answer key.'
  }
}

function getGenericSubmissionSummary(savedAnswer) {
  return Object.entries(savedAnswer || {})
    .filter(([key]) => !['assessmentResult', 'gradingResult'].includes(key))
    .map(([key, value]) => `${key}: ${formatQuestionAnswer({ isMathEnabled: false }, value)}`)
}

export function getQuestSubmissionSummary(quest, savedAnswer, taskContent = null) {
  if (quest?.id === 'quest-3') {
    const answer = savedAnswer || {}
    return [
      `Current scene: ${answer.currentScene || 1}/3`,
      `Scenes completed: ${answer.scenesRead || 0}/3`,
      `Lesson read: ${answer.lessonRead ? 'Yes' : 'No'}`,
      `Final hall: ${answer.finalHall || 'Not finished yet'}`
    ]
  }

  if (quest?.id === 'end-quest') {
    return [`Final status: ${savedAnswer?.finalStatus || 'Not completed yet'}`]
  }

  const resolvedTaskContent = getResolvedTaskContent(quest, taskContent)
  const normalizedSubmission = normalizeSubmission(quest, savedAnswer, resolvedTaskContent)
  const result = savedAnswer?.assessmentResult || savedAnswer?.gradingResult || null

  const lines = []

  if (result) {
    lines.push(
      `Score: ${result.correctCount || 0}/${result.totalQuestions || 0} (${result.scorePercent || 0}%)`
    )
    lines.push(`Result: ${result.passed ? 'Passed' : 'Needs review'}`)
  }

  if (resolvedTaskContent?.questions?.length) {
    resolvedTaskContent.questions.forEach((question) => {
      const answerValue = normalizedSubmission[question.key]

      if (!hasSubmissionValue(answerValue)) {
        return
      }

      lines.push(`${question.question}: ${formatQuestionAnswer(question, answerValue)}`)
    })
  }

  return lines.length ? lines : getGenericSubmissionSummary(savedAnswer)
}

export function isDiscussionQuest(questId) {
  const quest = getQuestById(questId)
  return quest?.task?.mode === 'discussion'
}
