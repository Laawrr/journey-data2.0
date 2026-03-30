import { requestAction } from './client'

export async function getFinalSummary(identity) {
  const payload =
    typeof identity === 'string'
      ? { email: identity }
      : { userId: identity?.userId || identity?.id || '', email: identity?.email || '' }

  return requestAction('getFinalSummary', payload)
}
