<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import AdminStatCard from '@/components/admin/AdminStatCard.vue'
import ReportFilterPanel from '@/components/admin/ReportFilterPanel.vue'
import {
  exportActivityLogsToExcel,
  exportClassProgressReportToExcel,
  printAdminPage
} from '@/services/adminReports'
import {
  getAdminActivityLogsData,
  getAllStudentsData,
  getSectionSummaryData
} from '@/services/adminService'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const route = useRoute()

const filters = reactive({
  reportType: 'overall',
  section: ''
})

const students = ref([])
const sections = ref([])
const activityLogs = ref([])
const generatedAt = ref('')
const meta = ref(null)
const isLoading = ref(false)
const error = ref('')
const lastPrintedRoute = ref('')

const reportTitle = computed(() => {
  if (filters.reportType === 'section' && filters.section) {
    return `${filters.section} Section Report`
  }

  const titles = {
    overall: 'Overall Class Report',
    section: 'By Section Report',
    passed: 'Passed Students Report',
    incomplete: 'Incomplete Students Report'
  }

  return titles[filters.reportType] || 'Class Progress Report'
})

const filteredStudents = computed(() => {
  let result = [...students.value]

  if (filters.section) {
    result = result.filter((student) => student.section === filters.section)
  }

  if (filters.reportType === 'passed') {
    result = result.filter((student) => student.passed)
  }

  if (filters.reportType === 'incomplete') {
    result = result.filter((student) => !student.passed || student.overallStatus !== 'PASSED')
  }

  return result
})

const filteredActivityLogs = computed(() => {
  const visibleStudentIds = new Set(filteredStudents.value.map((student) => student.userId))

  return activityLogs.value.filter((log) => visibleStudentIds.has(log.studentId))
})

const recentActivityPreview = computed(() => filteredActivityLogs.value.slice(0, 24))

const reportSummary = computed(() => ({
  totalStudents: filteredStudents.value.length,
  passedStudents: filteredStudents.value.filter((student) => student.passed).length,
  inProgressStudents: filteredStudents.value.filter((student) => student.overallStatus === 'IN_PROGRESS')
    .length,
  averageScore: filteredStudents.value.length
    ? Math.round(
        filteredStudents.value.reduce(
          (total, student) => total + Number(student.totalScore || 0),
          0
        ) / filteredStudents.value.length
      )
    : 0
}))

async function loadReportsData() {
  isLoading.value = true
  error.value = ''

  try {
    const [studentsResult, sectionResult, logsResult] = await Promise.all([
      getAllStudentsData(authStore.activeAdminUser),
      getSectionSummaryData(authStore.activeAdminUser),
      getAdminActivityLogsData(authStore.activeAdminUser)
    ])

    students.value = studentsResult.data || []
    sections.value = (sectionResult.data || []).map((item) => item.section)
    activityLogs.value = logsResult.data || []
    generatedAt.value = new Date().toLocaleString()
    meta.value = studentsResult.meta

    if (route.query.print === '1' && lastPrintedRoute.value !== route.fullPath) {
      lastPrintedRoute.value = route.fullPath
      await nextTick()
      printAdminPage()
    }
  } catch (loadError) {
    error.value = loadError.message || 'Unable to load report data.'
  } finally {
    isLoading.value = false
  }
}

function handleOnline() {
  loadReportsData()
}

function updateFilters(nextFilters) {
  Object.assign(filters, nextFilters)
}

function exportReport() {
  error.value = ''

  if (!filteredStudents.value.length) {
    error.value = 'No student rows match the current report filters.'
    return
  }

  exportClassProgressReportToExcel(filteredStudents.value, reportTitle.value)
}

function exportActivityLogs() {
  error.value = ''

  if (!filteredActivityLogs.value.length) {
    error.value = 'No activity logs match the current report filters.'
    return
  }

  exportActivityLogsToExcel(filteredActivityLogs.value, `${reportTitle.value} activity log`)
}

onMounted(() => {
  loadReportsData()
  window.addEventListener('online', handleOnline)
})

onBeforeUnmount(() => {
  window.removeEventListener('online', handleOnline)
})
</script>

<template>
  <section class="page-grid admin-reports">
    <header class="admin-reports__print-header" aria-hidden="true">
      <h1 class="admin-reports__print-title">{{ reportTitle }}</h1>
      <p class="admin-reports__print-sub">
        Generated {{ generatedAt || '—' }} · Section {{ filters.section || 'All sections' }} ·
        {{ filters.reportType === 'overall'
          ? 'Overall class'
          : filters.reportType === 'section'
            ? 'By section'
            : filters.reportType === 'passed'
              ? 'Passed students'
              : 'Incomplete students' }}
      </p>
    </header>

    <section class="page-card section-card admin-reports__intro stack-md">
      <div class="admin-reports__top page-head">
        <div class="stack-sm">
          <span class="eyebrow">Printable Reports</span>
          <h2 class="heading-md">{{ reportTitle }}</h2>
          <p class="text-soft admin-reports__lede">
            Prepare classroom summaries, print clean report pages, and export Excel-friendly tables
            for both student progress and activity logs.
          </p>
          <p v-if="meta?.warning" class="error-text">{{ meta.warning }}</p>
          <p v-if="error" class="error-text">{{ error }}</p>
        </div>

        <div class="admin-reports__actions page-actions no-print">
          <button class="button button-secondary" type="button" @click="loadReportsData">
            {{ isLoading ? 'Refreshing...' : 'Refresh Data' }}
          </button>
          <button class="button button-secondary" type="button" @click="printAdminPage">
            Print Report
          </button>
          <button class="button button-accent" type="button" @click="exportReport">
            Export Report to Excel
          </button>
          <button class="button button-accent" type="button" @click="exportActivityLogs">
            Export Logs to Excel
          </button>
        </div>
      </div>

      <ReportFilterPanel
        :model-value="filters"
        :sections="sections"
        @update:model-value="updateFilters"
      />

      <div class="summary-grid admin-reports__summary">
        <AdminStatCard
          title="Included Students"
          :value="reportSummary.totalStudents"
          description="Students included in the current report scope."
        />
        <AdminStatCard
          title="Passed Students"
          :value="reportSummary.passedStudents"
          description="Students in the report who already reached PASSED."
          tone="accent"
        />
        <AdminStatCard
          title="In Progress"
          :value="reportSummary.inProgressStudents"
          description="Learners still moving through the journey."
          tone="secondary"
        />
        <AdminStatCard
          title="Average Score"
          :value="reportSummary.averageScore"
          description="Average total score across the included report rows."
        />
      </div>
    </section>

    <section class="page-card section-card admin-reports__panel stack-lg">
      <header class="admin-reports__panel-head">
        <div class="stack-sm">
          <h2 class="heading-md">Student progress</h2>
          <p class="text-soft">
            Rows reflect the filters above. Use horizontal scroll on small screens if the table is
            wide.
          </p>
        </div>
        <ul class="admin-reports__meta-chips no-print" aria-label="Report context">
          <li>{{ generatedAt || 'Preparing report…' }}</li>
          <li>{{ filters.section || 'All sections' }}</li>
          <li>{{ filters.reportType }}</li>
        </ul>
      </header>

      <div v-if="filteredStudents.length" class="admin-reports__table data-table-shell">
        <div class="data-table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Email</th>
                <th>Section</th>
                <th>Account</th>
                <th>Journey Status</th>
                <th>Total Score</th>
                <th>Completed Quests</th>
                <th>Saved Responses</th>
                <th>Current Quest</th>
                <th>Last Updated</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="student in filteredStudents" :key="student.userId">
                <td>{{ student.fullName }}</td>
                <td>{{ student.email }}</td>
                <td>{{ student.section }}</td>
                <td>{{ student.accountStatus }}</td>
                <td>{{ student.overallStatus }}</td>
                <td>{{ student.totalScore }}</td>
                <td>{{ student.completedQuestCount }}</td>
                <td>{{ student.responseCount }}</td>
                <td>{{ student.currentQuestLabel }}</td>
                <td>
                  {{
                    student.lastUpdated
                      ? new Date(student.lastUpdated).toLocaleString()
                      : 'No activity yet'
                  }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <p v-else class="text-soft admin-reports__empty">No student rows match the current report filters.</p>
    </section>

    <section class="page-card section-card admin-reports__panel stack-lg">
      <header class="admin-reports__panel-head">
        <div class="stack-sm">
          <h2 class="heading-md">Activity log</h2>
          <p class="text-soft">
            Recent actions for students in this report. Export to Excel for the full filtered log
            set.
          </p>
        </div>
      </header>

      <div v-if="recentActivityPreview.length" class="admin-reports__table data-table-shell">
        <div class="data-table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Student</th>
                <th>Section</th>
                <th>Action</th>
                <th>Target</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in recentActivityPreview" :key="log.logId">
                <td>{{ log.createdAt ? new Date(log.createdAt).toLocaleString() : 'No timestamp' }}</td>
                <td>{{ log.fullName }}</td>
                <td>{{ log.section }}</td>
                <td>{{ log.action }}</td>
                <td>{{ log.target || 'Not set' }}</td>
                <td>{{ log.details || 'No details' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <p v-else class="text-soft admin-reports__empty">No activity log rows match the current report filters.</p>
    </section>
  </section>
</template>

<style scoped>
.admin-reports__intro {
  gap: 1.35rem;
}

.admin-reports__lede {
  max-width: 44rem;
}

.admin-reports__summary {
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}

.admin-reports__top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.admin-reports__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: flex-end;
}

.admin-reports__panel-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  padding-bottom: 0.25rem;
  border-bottom: 1px solid rgba(135, 76, 98, 0.08);
}

.admin-reports__meta-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--color-text-soft);
}

.admin-reports__meta-chips li {
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  background: rgba(242, 211, 136, 0.22);
  color: var(--color-primary);
}

.admin-reports__table {
  min-width: 0;
}

.admin-reports__empty {
  margin: 0;
  padding: 0.5rem 0;
}

.admin-reports__print-header {
  display: none;
}

.admin-reports__print-title {
  margin: 0 0 0.35rem;
  font-family: var(--font-heading);
  font-size: 1.35rem;
  color: var(--color-text);
}

.admin-reports__print-sub {
  margin: 0;
  font-size: 0.88rem;
  color: var(--color-text-soft);
}

@media print {
  .admin-reports__print-header {
    display: block;
    margin-bottom: 1.25rem;
    padding-bottom: 0.85rem;
    border-bottom: 1px solid #ccc;
    break-after: avoid;
    page-break-after: avoid;
  }

  .admin-reports__top {
    display: none !important;
  }

  /* Document-style summary: keep values, drop decorative card copy */
  .admin-reports :deep(.admin-stat-card p.text-soft) {
    display: none !important;
  }

  .admin-reports :deep(.admin-stat-card .eyebrow) {
    font-size: 0.72rem !important;
    letter-spacing: 0.04em;
  }

  .admin-reports :deep(.admin-stat-card__value) {
    font-size: 1.5rem !important;
  }

  /* Class snapshot / line chart must never appear in this report */
  .admin-reports :deep(.admin-summary-chart) {
    display: none !important;
  }

  .admin-reports__intro {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .admin-reports__panel {
    break-inside: auto;
    page-break-inside: auto;
    box-shadow: none !important;
    border: 1px solid #ddd !important;
    background: #fff !important;
    margin-bottom: 0.75rem;
  }

  .admin-reports__panel-head {
    border-bottom-color: #ccc !important;
    break-after: avoid;
    page-break-after: avoid;
  }

  .admin-reports__meta-chips {
    display: none !important;
  }

  .data-table-shell {
    border: 1px solid #ddd !important;
    background: #fff !important;
    break-inside: auto;
  }

  .data-table {
    min-width: 0 !important;
  }

  .data-table thead {
    display: table-header-group;
  }

  .data-table th {
    background: #f0f4f3 !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .data-table th,
  .data-table td {
    padding: 0.45rem 0.5rem !important;
    font-size: 0.78rem !important;
  }

  .data-table tbody tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }
}
</style>
