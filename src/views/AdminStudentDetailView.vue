<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import StatusBadge from '@/components/StatusBadge.vue'
import ScoreSummaryCard from '@/components/admin/ScoreSummaryCard.vue'
import StudentProgressPanel from '@/components/admin/StudentProgressPanel.vue'
import { buildStudentPerformanceReport, downloadAdminJsonReport, printAdminPage } from '@/services/adminReports'
import { getStudentDetailData } from '@/services/adminService'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()

const detail = ref(null)
const meta = ref(null)
const isLoading = ref(false)
const error = ref('')
const lastPrintedRoute = ref('')

const student = computed(() => detail.value?.student || null)
const progress = computed(() => detail.value?.progress || null)
const scores = computed(() => detail.value?.scores || null)
const responses = computed(() => detail.value?.responses || [])
const summary = computed(() => detail.value?.summary || null)

function formatDate(value) {
  if (!value) {
    return 'No timestamp yet'
  }

  return new Date(value).toLocaleString()
}

async function loadDetail() {
  isLoading.value = true
  error.value = ''

  try {
    const result = await getStudentDetailData(authStore.user, route.params.id)
    detail.value = result.data
    meta.value = result.meta

    if (route.query.print === '1' && lastPrintedRoute.value !== route.fullPath) {
      lastPrintedRoute.value = route.fullPath
      await nextTick()
      printAdminPage()
    }
  } catch (loadError) {
    error.value = loadError.message || 'Unable to load the student report.'
  } finally {
    isLoading.value = false
  }
}

function handleOnline() {
  loadDetail()
}

function downloadReport() {
  if (!detail.value) {
    return
  }

  const report = buildStudentPerformanceReport({
    detail: detail.value,
    generatedBy: authStore.user?.fullName || authStore.user?.email || 'Teacher'
  })

  downloadAdminJsonReport(report, `student-report-${student.value?.fullName || 'learner'}`)
}

function openCertificate() {
  if (!student.value) {
    return
  }

  router.push({
    name: 'admin-certificate',
    params: {
      id: student.value.userId
    }
  })
}

watch(
  () => route.params.id,
  () => {
    loadDetail()
  },
  {
    immediate: true
  }
)

onMounted(() => {
  window.addEventListener('online', handleOnline)
})

onBeforeUnmount(() => {
  window.removeEventListener('online', handleOnline)
})
</script>

<template>
  <section class="page-grid">
    <section class="page-card section-card stack-lg">
      <div v-if="student" class="admin-student-detail__hero">
        <div class="stack-sm">
          <span class="eyebrow">Student Detail</span>
          <h2 class="heading-md">{{ student.fullName }}</h2>
          <p class="text-soft">
            @{{ student.username || 'no-username' }} | {{ student.email }} | {{ student.section }}
            | Current quest:
            {{ student.currentQuestLabel }}
          </p>
          <div class="pill-row">
            <StatusBadge :status="student.overallStatus" />
            <span class="eyebrow">{{ student.passed ? 'Passed' : 'Not Passed' }}</span>
            <span class="eyebrow">{{ student.completedQuestCount }} stages completed</span>
          </div>
          <p v-if="meta?.warning" class="error-text">{{ meta.warning }}</p>
          <p v-if="error" class="error-text">{{ error }}</p>
        </div>

        <div class="admin-student-detail__actions no-print">
          <RouterLink class="button button-ghost" :to="{ name: 'admin-students' }">Back to Students</RouterLink>
          <button class="button button-secondary" type="button" @click="loadDetail">
            {{ isLoading ? 'Refreshing...' : 'Refresh Detail' }}
          </button>
          <button class="button button-secondary" type="button" @click="printAdminPage">Print Report</button>
          <button class="button button-accent" type="button" @click="downloadReport">Download JSON</button>
          <button
            class="button button-primary"
            type="button"
            :disabled="!student.readyForCertificate"
            @click="openCertificate"
          >
            Generate Certificate
          </button>
        </div>
      </div>
    </section>

    <section v-if="student && progress && summary" class="summary-grid">
      <article class="page-card section-card stack-sm">
        <span class="eyebrow">Profile</span>
        <h3 class="heading-sm">Student Information</h3>
        <p class="text-soft"><strong>Full Name:</strong> {{ student.fullName }}</p>
        <p class="text-soft"><strong>Username:</strong> {{ student.username || 'Not set' }}</p>
        <p class="text-soft"><strong>Email:</strong> {{ student.email }}</p>
        <p class="text-soft"><strong>Birthday:</strong> {{ student.birthday || 'Not set' }}</p>
        <p class="text-soft"><strong>Section:</strong> {{ student.section }}</p>
        <p class="text-soft"><strong>Account Status:</strong> {{ student.accountStatus || 'ACTIVE' }}</p>
        <p class="text-soft"><strong>Created At:</strong> {{ formatDate(student.createdAt) }}</p>
        <p class="text-soft"><strong>Role:</strong> {{ student.role }}</p>
      </article>

      <article class="page-card section-card stack-sm">
        <span class="eyebrow">Journey Summary</span>
        <h3 class="heading-sm">Completion Status</h3>
        <p class="text-soft"><strong>Current Quest:</strong> {{ progress.currentQuestLabel }}</p>
        <p class="text-soft"><strong>Overall Status:</strong> {{ progress.overallStatus }}</p>
        <p class="text-soft"><strong>Completed Quests:</strong> {{ summary.completedQuestCount }}</p>
        <p class="text-soft">
          <strong>Missing Quests:</strong>
          {{ summary.missingQuests.length ? summary.missingQuests.join(', ') : 'None' }}
        </p>
        <p class="text-soft"><strong>Pass / Fail:</strong> {{ summary.passFailResult }}</p>
        <p class="text-soft">
          <strong>Certificate Ready:</strong> {{ summary.readyForCertificate ? 'Yes' : 'No' }}
        </p>
      </article>
    </section>

    <section v-if="progress" class="page-card section-card stack-lg">
      <div class="stack-sm">
        <h2 class="heading-md">Quest Progress Tracking</h2>
        <p class="text-soft">
          Review every quest stage, from Quest 1 through END QUEST, using the same progression
          fields saved to Google Sheets.
        </p>
      </div>

      <StudentProgressPanel :progress="progress" />
    </section>

    <ScoreSummaryCard v-if="scores" :scores="scores" />

    <section class="page-card section-card stack-lg">
      <div class="stack-sm">
        <h2 class="heading-md">Submitted Responses</h2>
        <p class="text-soft">
          These responses come from the saved quest answers and can be printed with the student
          report when needed.
        </p>
      </div>

      <div class="admin-student-detail__responses">
        <table v-if="responses.length">
          <thead>
            <tr>
              <th>Quest</th>
              <th>Question</th>
              <th>Answer</th>
              <th>Submitted At</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in responses" :key="`${item.questName}-${item.question}-${item.submittedAt}`">
              <td>{{ item.questName }}</td>
              <td>{{ item.question }}</td>
              <td>{{ item.answer }}</td>
              <td>{{ formatDate(item.submittedAt) }}</td>
            </tr>
          </tbody>
        </table>

        <p v-else class="text-soft">No saved responses are available for this student yet.</p>
      </div>
    </section>
  </section>
</template>

<style scoped>
.admin-student-detail__hero {
  display: flex;
  justify-content: space-between;
  gap: 1.5rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.admin-student-detail__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: flex-end;
}

.admin-student-detail__responses {
  overflow-x: auto;
}

.admin-student-detail__responses table {
  width: 100%;
  min-width: 760px;
  border-collapse: collapse;
}

.admin-student-detail__responses th,
.admin-student-detail__responses td {
  padding: 0.85rem;
  border-bottom: 1px solid rgba(135, 76, 98, 0.08);
  text-align: left;
  vertical-align: top;
}

.admin-student-detail__responses th {
  color: var(--color-primary);
  font-size: 0.82rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
</style>
