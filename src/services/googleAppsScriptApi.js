export { getApiBaseUrl, isBackendConfigured, requestAction } from './api/client'
export { loginUser, signupUser } from './api/authApi'
export {
  getUserProgress,
  markQuestComplete,
  saveQuestProgress,
  saveQuestScore,
  submitQuestAnswers,
  syncUserJourney
} from './api/progressApi'
export { getFinalSummary } from './api/summaryApi'

export async function fetchUserProgress(identity) {
  const { getUserProgress } = await import('./api/progressApi')
  return getUserProgress(identity)
}

export async function saveUserProgress(user, progress) {
  const { syncUserJourney } = await import('./api/progressApi')
  return syncUserJourney(user, progress)
}
