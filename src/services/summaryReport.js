export function buildSummaryReport({ user, progress, questCards }) {
  return {
    generatedAt: new Date().toISOString(),
    learner: {
      userId: user?.userId || user?.id || '',
      fullName: user?.fullName || '',
      username: user?.username || '',
      email: user?.email || '',
      birthday: user?.birthday || '',
      section: user?.section || ''
    },
    finalResult: progress?.finalResult || {},
    journeySummary: progress?.journeySummary || {},
    scores: progress?.scores || {},
    quests: (questCards || []).map((quest) => ({
      id: quest.id,
      title: quest.title,
      status: quest.status,
      passed: Boolean(quest.record?.passed),
      completed: Boolean(quest.record?.completed),
      answers: quest.savedLines || []
    }))
  }
}

export function downloadSummaryReport(report) {
  const fileName = `journey-summary-${report?.learner?.fullName || 'student'}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
  const fileContent = JSON.stringify(report, null, 2)
  const blob = new Blob([fileContent], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `${fileName}.json`
  link.click()

  URL.revokeObjectURL(url)
}

export function printSummaryPage() {
  window.print()
}
