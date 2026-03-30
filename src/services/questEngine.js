import { getQuestById } from './questCatalog'

function normalizeText(value) {
  return String(value || '').trim()
}

function normalizeCompactText(value) {
  return normalizeText(value).toLowerCase().replace(/\s+/g, ' ')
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

  if (!higherAverage || wholeTruth.length < 12 || misleading.length < 12) {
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

  if (!answers.bestMeasure.includes('median')) {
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
  const trustMean = normalizeText(submission.trustMean)
  const trustMedian = normalizeText(submission.trustMedian)

  if (!temperatureMeasure || !temperatureExplanation || !trustMean || !trustMedian) {
    return {
      passed: false,
      message: 'Complete all Quest 5 responses before submitting.'
    }
  }

  if (!['mean', 'median'].includes(temperatureMeasure)) {
    return {
      passed: false,
      message: 'Choose either mean or median for Question 1.'
    }
  }

  if (temperatureExplanation.length < 15) {
    return {
      passed: false,
      message: 'Explain why your chosen measure best represents the temperature data.'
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

  if (trustMean.length < 12 || trustMedian.length < 12) {
    return {
      passed: false,
      message: 'Write short reflections for when to trust the mean and when to trust the median.'
    }
  }

  return {
    passed: true,
    message: successMessage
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
      return ['Discussion quest completed.']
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
