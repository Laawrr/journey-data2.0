import { getQuestById } from './questCatalog'

function normalizeText(value) {
  return String(value || '').trim()
}

function normalizeCompactText(value) {
  return normalizeText(value).toLowerCase().replace(/\s+/g, ' ')
}

function includesAnyKeyword(value, keywords = []) {
  const normalizedValue = normalizeCompactText(value)
  return keywords.some((keyword) => normalizedValue.includes(normalizeCompactText(keyword)))
}

function includesKeywordGroups(value, groups = []) {
  const normalizedValue = normalizeCompactText(value)
  return groups.every((group) =>
    group.some((keyword) => normalizedValue.includes(normalizeCompactText(keyword)))
  )
}

function buildTemplate(fields = []) {
  return fields.reduce((result, field) => {
    result[field.key] = ''
    return result
  }, {})
}

export function createSubmissionTemplate(quest) {
  return quest?.task?.fields ? buildTemplate(quest.task.fields) : {}
}

export function normalizeSubmission(quest, savedAnswer) {
  const template = createSubmissionTemplate(quest)

  if (!savedAnswer || typeof savedAnswer !== 'object' || Array.isArray(savedAnswer)) {
    const legacyValue = normalizeText(savedAnswer)

    if (legacyValue && quest?.task?.fields?.length === 1) {
      return {
        ...template,
        [quest.task.fields[0].key]: legacyValue
      }
    }

    return template
  }

  return {
    ...template,
    ...savedAnswer
  }
}

export function evaluateQuestSubmission(quest, submission) {
  if (!quest) {
    return {
      passed: false,
      message: 'Quest data is unavailable.'
    }
  }

  switch (quest.id) {
    case 'quest-1':
      return evaluateQuestOne(submission)
    case 'quest-2':
      return evaluateQuestTwo(submission)
    case 'quest-3':
      return {
        passed: true,
        message: quest.completionText
      }
    case 'quest-4':
      return evaluateQuestFour(submission, quest.completionText)
    case 'quest-5':
      return evaluateQuestFive(submission, quest.completionText)
    case 'quest-6':
      return evaluateQuestSix(quest, submission)
    default:
      return {
        passed: false,
        message: 'No evaluator is configured for this quest.'
      }
  }
}

function evaluateQuestOne(submission = {}) {
  const higherAverage = normalizeText(submission.higherAverage)
  const wholeTruth = normalizeText(submission.wholeTruth)
  const misleading = normalizeText(submission.misleading)
  const wholeTruthLooksCorrect =
    includesAnyKeyword(wholeTruth, [
      'not the whole truth',
      'not entirely',
      'not completely',
      'partial',
      'partly',
      'no'
    ]) || includesKeywordGroups(wholeTruth, [['higher average'], ['but', 'however']])
  const misleadingLooksCorrect = includesAnyKeyword(misleading, [
    'outlier',
    'extreme',
    '1200',
    'one very large',
    'very large',
    'unusual',
    'consistent',
    'steady'
  ])

  if (!higherAverage || wholeTruth.length < 20 || misleading.length < 20) {
    return {
      passed: false,
      message: 'Complete all Quest 1 answers thoughtfully before submitting.'
    }
  }

  if (higherAverage !== 'Merchant B') {
    return {
      passed: false,
      message: 'Recheck the averages. One merchant does have the higher average, even if the claim is incomplete.'
    }
  }

  if (!wholeTruthLooksCorrect || !misleadingLooksCorrect) {
    return {
      passed: false,
      message:
        'Your explanation needs the key idea: Merchant B has the higher mean, but one extreme sale makes the claim incomplete and can hide consistency.'
    }
  }

  return {
    passed: true,
    message:
      'Quest 1 complete. Merchant B has the higher average, but the data is misleading because one unusually large value affects the result.'
  }
}

function evaluateQuestTwo(submission = {}) {
  const answers = {
    ginebraMean: normalizeNumber(submission.ginebraMean),
    tntMean: normalizeNumber(submission.tntMean),
    ginebraMedian: normalizeNumber(submission.ginebraMedian),
    tntMedian: normalizeNumber(submission.tntMedian),
    ginebraMode: normalizeCompactText(submission.ginebraMode),
    tntMode: normalizeNumber(submission.tntMode),
    consistentTeam: normalizeCompactText(submission.consistentTeam)
  }

  const requiredValues = Object.values(answers)
  if (requiredValues.some((value) => !value)) {
    return {
      passed: false,
      message: 'Answer every Quest 2 field before submitting.'
    }
  }

  const checks = [
    answers.ginebraMean === 20,
    answers.tntMean === 20,
    answers.ginebraMedian === 20,
    answers.tntMedian === 20,
    ['no mode', 'none', 'no'].includes(answers.ginebraMode),
    answers.tntMode === 20,
    ['team tnt', 'tnt'].includes(answers.consistentTeam)
  ]

  if (checks.every(Boolean)) {
    return {
      passed: true,
      message:
        'Quest 2 complete. Both teams have the same mean and median, but Team TNT is more consistent because its scores do not change.'
    }
  }

  return {
    passed: false,
    message:
      'Some Quest 2 answers still need correction. Recheck the mean, median, mode, and which team stays the most consistent.'
  }
}

function evaluateSingleChoice(selectedValue, expectedValue, successMessage, failureMessage) {
  if (normalizeText(selectedValue) === normalizeText(expectedValue)) {
    return {
      passed: true,
      message: successMessage
    }
  }

  return {
    passed: false,
    message: failureMessage
  }
}

function evaluateQuestFour(submission = {}, successMessage) {
  const answers = {
    euclidMean: normalizeNumber(submission.euclidMean),
    pascalMean: normalizeNumber(submission.pascalMean),
    euclidMedian: normalizeNumber(submission.euclidMedian),
    pascalMedian: normalizeNumber(submission.pascalMedian),
    bestMeasure: normalizeCompactText(submission.bestMeasure),
    fairnessReflection: normalizeText(submission.fairnessReflection)
  }

  if (Object.values(answers).some((value) => !value)) {
    return {
      passed: false,
      message: 'Answer every Quest 4 task and reflection before submitting.'
    }
  }

  const correctNumbers =
    answers.euclidMean === 72.8 &&
    answers.pascalMean === 82 &&
    answers.euclidMedian === 88 &&
    answers.pascalMedian === 80

  if (!correctNumbers) {
    return {
      passed: false,
      message: 'Recheck the mean and median values for Section Euclid and Section Pascal.'
    }
  }

  if (
    !answers.bestMeasure.includes('median') ||
    !includesAnyKeyword(answers.bestMeasure, ['outlier', 'extreme', '9', 'very low'])
  ) {
    return {
      passed: false,
      message: 'Think about the extreme score in Section Euclid and which measure handles that fairly.'
    }
  }

  if (answers.fairnessReflection.length < 12) {
    return {
      passed: false,
      message: 'Add a short reflection about whether average is always fair.'
    }
  }

  return {
    passed: true,
    message: successMessage
  }
}

function evaluateQuestFive(submission = {}, successMessage) {
  const temperatureMeasure = normalizeCompactText(submission.temperatureMeasure)
  const temperatureExplanation = normalizeText(submission.temperatureExplanation)
  const customDataset = parseNumberList(submission.customDataset)
  const trustMean = normalizeCompactText(submission.trustMean)
  const trustMedian = normalizeCompactText(submission.trustMedian)

  if (!temperatureMeasure || !temperatureExplanation || !trustMean || !trustMedian) {
    return {
      passed: false,
      message: 'Complete all Quest 5 responses before submitting.'
    }
  }

  if (temperatureMeasure !== 'mean') {
    return {
      passed: false,
      message:
        'Recheck Question 1. The temperature values are close together, so the recommended answer is mean.'
    }
  }

  if (
    temperatureExplanation.length < 20 ||
    !includesAnyKeyword(temperatureExplanation, [
      'all values',
      'average',
      'close together',
      'no outlier',
      'no extreme',
      'fairly close'
    ])
  ) {
    return {
      passed: false,
      message:
        'Explain that the temperatures are fairly close together and that the mean uses all values without a strong outlier.'
    }
  }

  if (customDataset.length < 3) {
    return {
      passed: false,
      message: 'Create a dataset with at least three numbers for Question 2.'
    }
  }

  const customMean = customDataset.reduce((sum, value) => sum + value, 0) / customDataset.length
  const customMedian = calculateMedian(customDataset)

  if (!(customMean > customMedian)) {
    return {
      passed: false,
      message: 'Adjust your dataset so the mean is high while the median stays low.'
    }
  }

  const trustMeanLooksCorrect = includesAnyKeyword(trustMean, [
    'no outlier',
    'balanced',
    'all values',
    'normal',
    'symmetric',
    'close together'
  ])
  const trustMedianLooksCorrect = includesAnyKeyword(trustMedian, [
    'outlier',
    'extreme',
    'skewed',
    'unusual',
    'very high',
    'very low'
  ])

  if (trustMean.length < 12 || trustMedian.length < 12) {
    return {
      passed: false,
      message: 'Write short reflections for when to trust the mean and when to trust the median.'
    }
  }

  if (!trustMeanLooksCorrect || !trustMedianLooksCorrect) {
    return {
      passed: false,
      message:
        'Your reflections should explain that mean works best for balanced data, while median is safer when outliers or skewed values appear.'
    }
  }

  return {
    passed: true,
    message: successMessage
  }
}

function evaluateQuestSix(quest, submission = {}) {
  const sections = quest?.task?.sections || []
  const questions = sections.flatMap((section) =>
    (section.questions || []).map((question) => ({
      ...question,
      sectionId: section.id,
      sectionTitle: section.title
    }))
  )

  if (questions.some((question) => !hasResponse(submission[question.key]))) {
    return {
      passed: false,
      isValid: false,
      message: 'Answer every question in The Royal Trial before submitting.'
    }
  }

  let correctCount = 0
  const questionResults = {}
  const sectionScoreMap = {}

  questions.forEach((question) => {
    const isCorrect = isAssessmentAnswerCorrect(question, submission[question.key])

    if (isCorrect) {
      correctCount += 1
      sectionScoreMap[question.sectionId] = Number(sectionScoreMap[question.sectionId] || 0) + 1
    }

    questionResults[question.key] = {
      prompt: question.prompt,
      sectionTitle: question.sectionTitle,
      correct: isCorrect,
      userAnswer: formatAssessmentAnswer(submission[question.key], question),
      correctAnswer: formatAssessmentAnswer(question.correctAnswer, question),
      explanation: question.explanation || ''
    }
  })

  const sectionResults = sections.map((section) => ({
    id: section.id,
    title: section.title,
    correctCount: Number(sectionScoreMap[section.id] || 0),
    totalQuestions: section.questions?.length || 0
  }))

  const totalQuestions = questions.length
  const scorePercent = totalQuestions ? Math.round((correctCount / totalQuestions) * 100) : 0
  const passScore = Number(quest?.task?.passScore || 70)
  const passed = scorePercent >= passScore
  const message = passed
    ? `The Royal Trial is complete. You scored ${correctCount}/${totalQuestions} (${scorePercent}%). END QUEST is now unlocked.`
    : `You scored ${correctCount}/${totalQuestions} (${scorePercent}%). Review the correct answers below and try The Royal Trial again to unlock END QUEST.`

  return {
    isValid: true,
    completed: true,
    passed,
    message,
    result: {
      correctCount,
      totalQuestions,
      scorePercent,
      passScore,
      passed,
      sectionResults,
      questionResults,
      message
    }
  }
}

function parseNumberList(value) {
  return String(value || '')
    .split(',')
    .map((item) => Number(item.trim()))
    .filter((item) => Number.isFinite(item))
}

function calculateMedian(values) {
  const sortedValues = [...values].sort((first, second) => first - second)
  const middleIndex = Math.floor(sortedValues.length / 2)

  if (sortedValues.length % 2 === 0) {
    return (sortedValues[middleIndex - 1] + sortedValues[middleIndex]) / 2
  }

  return sortedValues[middleIndex]
}

function normalizeNumber(value) {
  const parsedNumber = Number(String(value || '').trim())
  return Number.isFinite(parsedNumber) ? parsedNumber : NaN
}

function hasResponse(value) {
  return String(value || '').trim().length > 0
}

function isAssessmentAnswerCorrect(question, value) {
  if (question?.input === 'number') {
    return normalizeNumber(value) === Number(question.correctAnswer)
  }

  return normalizeCompactText(value) === normalizeCompactText(question.correctAnswer)
}

function formatAssessmentAnswer(value, question = {}) {
  if (question?.input === 'number') {
    const numericValue = normalizeNumber(value)
    return Number.isFinite(numericValue) ? String(numericValue) : 'No answer'
  }

  return normalizeText(value) || 'No answer'
}

export function getQuestSubmissionSummary(quest, savedAnswer) {
  const submission = normalizeSubmission(quest, savedAnswer)

  switch (quest?.id) {
    case 'quest-1':
      return [
        `Higher average: ${submission.higherAverage || 'No saved answer'}`,
        `Whole truth: ${submission.wholeTruth || 'No saved answer'}`,
        `Misleading detail: ${submission.misleading || 'No saved answer'}`
      ]
    case 'quest-2':
      return [
        `Ginebra mean: ${submission.ginebraMean || 'No saved answer'}`,
        `TNT mean: ${submission.tntMean || 'No saved answer'}`,
        `Ginebra median: ${submission.ginebraMedian || 'No saved answer'}`,
        `TNT median: ${submission.tntMedian || 'No saved answer'}`,
        `Ginebra mode: ${submission.ginebraMode || 'No saved answer'}`,
        `TNT mode: ${submission.tntMode || 'No saved answer'}`,
        `More consistent team: ${submission.consistentTeam || 'No saved answer'}`
      ]
    case 'quest-3':
      return [
        `Current scene: ${submission.currentScene || 1}/3`,
        `Scenes completed: ${submission.scenesRead || 0}/3`,
        `Lesson read: ${submission.lessonRead ? 'Yes' : 'No'}`,
        `Final hall: ${submission.finalHall || 'Not finished yet'}`
      ]
    case 'quest-4':
      return [
        `Euclid mean: ${submission.euclidMean || 'No saved answer'}`,
        `Pascal mean: ${submission.pascalMean || 'No saved answer'}`,
        `Euclid median: ${submission.euclidMedian || 'No saved answer'}`,
        `Pascal median: ${submission.pascalMedian || 'No saved answer'}`,
        `Best measure: ${submission.bestMeasure || 'No saved answer'}`,
        `Reflection: ${submission.fairnessReflection || 'No saved answer'}`
      ]
    case 'quest-5':
      return [
        `Best measure for temperatures: ${submission.temperatureMeasure || 'No saved answer'}`,
        `Explanation: ${submission.temperatureExplanation || 'No saved answer'}`,
        `Custom dataset: ${submission.customDataset || 'No saved answer'}`,
        `Trust mean: ${submission.trustMean || 'No saved answer'}`,
        `Trust median: ${submission.trustMedian || 'No saved answer'}`
      ]
    case 'quest-6': {
      const result = submission.assessmentResult || {}
      const sectionLines = (result.sectionResults || []).map(
        (section) => `${section.title}: ${section.correctCount}/${section.totalQuestions}`
      )

      return [
        `Score: ${result.correctCount || 0}/${result.totalQuestions || 10} (${result.scorePercent || 0}%)`,
        `Assessment result: ${result.passed ? 'Passed' : 'Completed for review'}`,
        ...sectionLines,
        'All ten answers were submitted to the royal assessment.'
      ]
    }
    case 'end-quest':
      return [`Final status: ${submission.finalStatus || 'Not completed yet'}`]
    default:
      return ['No saved answer']
  }
}

export function isDiscussionQuest(questId) {
  const quest = getQuestById(questId)
  return quest?.task?.mode === 'discussion'
}
