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
      getAllStudentsData(authStore.user),
      getSectionSummaryData(authStore.user),
      getAdminActivityLogsData(authStore.user)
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
  <section class="page-grid">
    <section class="page-card section-card stack-md">
      <div class="admin-reports__top page-head">
        <div class="stack-sm">
          <span class="eyebrow">Printable Reports</span>
          <h2 class="heading-md">{{ reportTitle }}</h2>
          <p class="text-soft">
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

      <div class="summary-grid">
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

    <section class="page-card section-card stack-lg">
      <div class="stack-sm">
        <h2 class="heading-md">Report Preview</h2>
        <p class="text-soft">
          Generated: {{ generatedAt || 'Preparing report...' }} | Section:
          {{ filters.section || 'All Sections' }} | Mode: {{ filters.reportType }}
        </p>
      </div>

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

      <p v-else class="text-soft">No student rows match the current report filters.</p>
    </section>

    <section class="page-card section-card stack-lg">
      <div class="stack-sm">
        <h2 class="heading-md">Activity Log Preview</h2>
        <p class="text-soft">
          This preview shows the most recent activity rows for the students included in the current
          report scope. Export to Excel for the full filtered log set.
        </p>
      </div>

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

      <p v-else class="text-soft">No activity log rows match the current report filters.</p>
    </section>
  </section>
</template>

<style scoped>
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

.admin-reports__table {
  min-width: 0;
}
</style>
