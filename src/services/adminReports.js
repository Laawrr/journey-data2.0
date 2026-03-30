export function printAdminPage() {
  window.print()
}

export function downloadAdminJsonReport(data, fileName = 'admin-report') {
  const safeFileName = String(fileName || 'admin-report')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${safeFileName}.json`
  link.click()
  URL.revokeObjectURL(url)
}

export function buildClassProgressReport({ summary, students, filters, generatedBy }) {
  return {
    generatedAt: new Date().toISOString(),
    generatedBy,
    filters,
    summary,
    students
  }
}

export function buildStudentPerformanceReport({ detail, generatedBy }) {
  return {
    generatedAt: new Date().toISOString(),
    generatedBy,
    student: detail.student,
    progress: detail.progress,
    scores: detail.scores,
    responses: detail.responses,
    summary: detail.summary
  }
}
