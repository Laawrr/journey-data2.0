<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import AdminStatCard from '@/components/admin/AdminStatCard.vue'
import ReportFilterPanel from '@/components/admin/ReportFilterPanel.vue'
import { buildClassProgressReport, downloadAdminJsonReport, printAdminPage } from '@/services/adminReports'
import { getAdminSummaryData, getAllStudentsData, getSectionSummaryData } from '@/services/adminService'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const route = useRoute()

const filters = reactive({
  reportType: 'overall',
  section: ''
})

const summary = ref(null)
const students = ref([])
const sections = ref([])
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

const reportSummary = computed(() => ({
  totalStudents: filteredStudents.value.length,
  passedStudents: filteredStudents.value.filter((student) => student.passed).length,
  inProgressStudents: filteredStudents.value.filter((student) => student.overallStatus === 'IN_PROGRESS').length,
  certificateReady: filteredStudents.value.filter((student) => student.readyForCertificate).length,
  averageScore: filteredStudents.value.length
    ? Math.round(
        filteredStudents.value.reduce((total, student) => total + Number(student.totalScore || 0), 0) /
          filteredStudents.value.length
      )
    : 0
}))

async function loadReportsData() {
  isLoading.value = true
  error.value = ''

  try {
    const [summaryResult, studentsResult, sectionResult] = await Promise.all([
      getAdminSummaryData(authStore.user),
      getAllStudentsData(authStore.user),
      getSectionSummaryData(authStore.user)
    ])

    summary.value = summaryResult.data
    students.value = studentsResult.data || []
    sections.value = (sectionResult.data || []).map((item) => item.section)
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

function handleDownloadReport() {
  const report = buildClassProgressReport({
    summary: {
      ...reportSummary.value,
      mostCompletedQuest: summary.value?.mostCompletedQuest || null,
      leastCompletedQuest: summary.value?.leastCompletedQuest || null
    },
    students: filteredStudents.value,
    filters: { ...filters },
    generatedBy: authStore.user?.fullName || authStore.user?.email || 'Teacher'
  })

  downloadAdminJsonReport(report, reportTitle.value)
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
      <div class="admin-reports__top">
        <div class="stack-sm">
          <span class="eyebrow">Printable Reports</span>
          <h2 class="heading-md">{{ reportTitle }}</h2>
          <p class="text-soft">
            Prepare classroom summaries, section reports, passed lists, or incomplete student lists
            with print-friendly styling and downloadable JSON output.
          </p>
          <p v-if="meta?.warning" class="error-text">{{ meta.warning }}</p>
          <p v-if="error" class="error-text">{{ error }}</p>
        </div>

        <div class="admin-reports__actions no-print">
          <button class="button button-secondary" type="button" @click="loadReportsData">
            {{ isLoading ? 'Refreshing...' : 'Refresh Data' }}
          </button>
          <button class="button button-secondary" type="button" @click="printAdminPage">Print Report</button>
          <button class="button button-accent" type="button" @click="handleDownloadReport">
            Download JSON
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
          description="Rows that match the current report filters."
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
          description="Average total score across the report rows."
        />
      </div>
    </section>

    <section class="page-card section-card stack-lg">
      <div class="stack-sm">
        <h2 class="heading-md">Report Preview</h2>
        <p class="text-soft">
          Generation date: {{ new Date().toLocaleString() }} | Filtered by:
          {{ filters.section || 'All Sections' }} | Mode:
          {{ filters.reportType }}
        </p>
      </div>

      <div class="admin-reports__table">
        <table v-if="filteredStudents.length">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Section</th>
              <th>Status</th>
              <th>Total Score</th>
              <th>Current Quest</th>
              <th>Passed</th>
              <th>Certificate Ready</th>
              <th>Last Updated</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="student in filteredStudents" :key="student.userId">
              <td>{{ student.fullName }}</td>
              <td>{{ student.section }}</td>
              <td>{{ student.overallStatus }}</td>
              <td>{{ student.totalScore }}</td>
              <td>{{ student.currentQuestLabel }}</td>
              <td>{{ student.passed ? 'Yes' : 'No' }}</td>
              <td>{{ student.readyForCertificate ? 'Yes' : 'No' }}</td>
              <td>{{ student.lastUpdated ? new Date(student.lastUpdated).toLocaleString() : 'No activity yet' }}</td>
            </tr>
          </tbody>
        </table>

        <p v-else class="text-soft">No student rows match the current report filters.</p>
      </div>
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
  overflow-x: auto;
}

.admin-reports__table table {
  width: 100%;
  min-width: 860px;
  border-collapse: collapse;
}

.admin-reports__table th,
.admin-reports__table td {
  padding: 0.85rem;
  border-bottom: 1px solid rgba(135, 76, 98, 0.08);
  text-align: left;
  vertical-align: top;
}

.admin-reports__table th {
  color: var(--color-primary);
  font-size: 0.82rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
</style>
