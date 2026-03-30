<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AdminStatCard from '@/components/admin/AdminStatCard.vue'
import StudentFilters from '@/components/admin/StudentFilters.vue'
import StudentTable from '@/components/admin/StudentTable.vue'
import { getAllStudentsData, getSectionSummaryData } from '@/services/adminService'
import { QUESTS } from '@/services/questCatalog'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

function createDefaultFilters() {
  return {
    search: '',
    section: '',
    status: '',
    currentQuest: '',
    passed: '',
    sortBy: 'name',
    sortDirection: 'asc'
  }
}

const filters = reactive(createDefaultFilters())
const students = ref([])
const sections = ref([])
const meta = ref(null)
const isLoading = ref(false)
const error = ref('')

let filterTimeoutId = 0

const questOptions = computed(() => [
  ...QUESTS.map((quest) => ({
    value: quest.id,
    label: quest.title
  })),
  {
    value: 'summary',
    label: 'Summary'
  }
])

const visiblePassed = computed(() => students.value.filter((student) => student.passed).length)
const visibleInProgress = computed(
  () => students.value.filter((student) => student.overallStatus === 'IN_PROGRESS').length
)
const visibleCertificates = computed(
  () => students.value.filter((student) => student.readyForCertificate).length
)

async function loadSections() {
  try {
    const result = await getSectionSummaryData(authStore.user)
    sections.value = (result.data || []).map((item) => item.section)
  } catch (loadError) {
    sections.value = []
  }
}

async function loadStudents() {
  isLoading.value = true
  error.value = ''

  try {
    const result = await getAllStudentsData(authStore.user, { ...filters })
    students.value = result.data || []
    meta.value = result.meta
  } catch (loadError) {
    error.value = loadError.message || 'Unable to load student records.'
  } finally {
    isLoading.value = false
  }
}

function scheduleLoad() {
  window.clearTimeout(filterTimeoutId)
  filterTimeoutId = window.setTimeout(() => {
    loadStudents()
  }, 220)
}

function resetFilters() {
  Object.assign(filters, createDefaultFilters())
}

function updateFilters(nextFilters) {
  Object.assign(filters, nextFilters)
}

function openStudentDetail(student) {
  router.push({
    name: 'admin-student-detail',
    params: {
      id: student.userId
    }
  })
}

function openPrintableReport(student) {
  router.push({
    name: 'admin-student-detail',
    params: {
      id: student.userId
    },
    query: {
      print: '1'
    }
  })
}

function openCertificate(student) {
  router.push({
    name: 'admin-certificate',
    params: {
      id: student.userId
    }
  })
}

function handleOnline() {
  loadSections()
  loadStudents()
}

watch(
  filters,
  () => {
    scheduleLoad()
  },
  {
    deep: true
  }
)

onMounted(() => {
  loadSections()
  loadStudents()
  window.addEventListener('online', handleOnline)
})

onBeforeUnmount(() => {
  window.clearTimeout(filterTimeoutId)
  window.removeEventListener('online', handleOnline)
})
</script>

<template>
  <section class="page-grid">
    <section class="page-card section-card stack-md">
      <div class="admin-students__top">
        <div class="stack-sm">
          <span class="eyebrow">Student Monitoring</span>
          <h2 class="heading-md">Track every learner record</h2>
          <p class="text-soft">
            Search students by name, section, status, or current quest, then open detailed progress
            reports and certificates from one table.
          </p>
          <p v-if="meta?.warning" class="error-text">{{ meta.warning }}</p>
          <p v-if="error" class="error-text">{{ error }}</p>
        </div>

        <button class="button button-secondary no-print" type="button" @click="loadStudents">
          {{ isLoading ? 'Refreshing...' : 'Refresh List' }}
        </button>
      </div>

      <div class="summary-grid">
        <AdminStatCard
          title="Visible Students"
          :value="students.length"
          description="Students currently shown after filtering."
        />
        <AdminStatCard
          title="Passed"
          :value="visiblePassed"
          description="Visible learners who already reached PASSED."
          tone="accent"
        />
        <AdminStatCard
          title="In Progress"
          :value="visibleInProgress"
          description="Visible learners who are still in the quest flow."
          tone="secondary"
        />
        <AdminStatCard
          title="Certificate Ready"
          :value="visibleCertificates"
          description="Learners who can already receive a completion certificate."
          tone="default"
        />
      </div>
    </section>

    <StudentFilters
      :model-value="filters"
      :sections="sections"
      :quests="questOptions"
      @update:model-value="updateFilters"
      @reset="resetFilters"
    />

    <StudentTable
      :students="students"
      @view-detail="openStudentDetail"
      @print-report="openPrintableReport"
      @open-certificate="openCertificate"
    />
  </section>
</template>

<style scoped>
.admin-students__top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  flex-wrap: wrap;
}
</style>
