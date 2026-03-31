<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AdminStatCard from '@/components/admin/AdminStatCard.vue'
import { getPassedStudentsData } from '@/services/adminService'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

const students = ref([])
const selectedSection = ref('')
const meta = ref(null)
const isLoading = ref(false)
const error = ref('')

const sectionOptions = computed(() =>
  Array.from(new Set(students.value.map((student) => student.section).filter(Boolean))).sort()
)

const certificateReadyStudents = computed(() =>
  students.value.filter((student) => {
    if (!student.readyForCertificate) {
      return false
    }

    if (selectedSection.value && student.section !== selectedSection.value) {
      return false
    }

    return true
  })
)

async function loadPassedStudents() {
  isLoading.value = true
  error.value = ''

  try {
    const result = await getPassedStudentsData(authStore.user)
    students.value = result.data || []
    meta.value = result.meta
  } catch (loadError) {
    error.value = loadError.message || 'Unable to load certificate-ready students.'
  } finally {
    isLoading.value = false
  }
}

function openCertificate(student, print = false) {
  router.push({
    name: 'admin-certificate',
    params: {
      id: student.userId
    },
    query: print
      ? {
          print: '1'
        }
      : {}
  })
}

function handleOnline() {
  loadPassedStudents()
}

onMounted(() => {
  loadPassedStudents()
  window.addEventListener('online', handleOnline)
})

onBeforeUnmount(() => {
  window.removeEventListener('online', handleOnline)
})
</script>

<template>
  <section class="page-grid">
    <section class="page-card section-card stack-md">
      <div class="admin-certificates__top page-head">
        <div class="stack-sm">
          <span class="eyebrow">Certificates</span>
          <h2 class="heading-md">Generate completion certificates</h2>
          <p class="text-soft">
            Show only learners who finished the full quest path, reached PASSED, and are ready for
            certificate printing or download.
          </p>
          <p v-if="meta?.warning" class="error-text">{{ meta.warning }}</p>
          <p v-if="error" class="error-text">{{ error }}</p>
        </div>

        <div class="admin-certificates__actions page-actions page-actions--stacked no-print">
          <label class="field-group admin-certificates__filter">
            <span class="field-label">Section</span>
            <select v-model="selectedSection" class="field-input">
              <option value="">All Sections</option>
              <option v-for="section in sectionOptions" :key="section" :value="section">{{ section }}</option>
            </select>
          </label>

          <button class="button button-secondary" type="button" @click="loadPassedStudents">
            {{ isLoading ? 'Refreshing...' : 'Refresh List' }}
          </button>
        </div>
      </div>

      <div class="summary-grid">
        <AdminStatCard
          title="Passed Students"
          :value="students.length"
          description="Students returned by the passed-students data source."
        />
        <AdminStatCard
          title="Certificate Ready"
          :value="certificateReadyStudents.length"
          description="Students who meet all certificate conditions after filtering."
          tone="accent"
        />
      </div>
    </section>

    <section class="dashboard-grid">
      <article
        v-for="student in certificateReadyStudents"
        :key="student.userId"
        class="page-card section-card stack-md admin-certificates__card"
      >
        <div class="stack-sm">
          <span class="eyebrow">Certificate Ready</span>
          <h3 class="heading-sm">{{ student.fullName }}</h3>
          <p class="text-soft">
            {{ student.section }} | Score: {{ student.totalScore }} | Last Updated:
            {{ student.lastUpdated ? new Date(student.lastUpdated).toLocaleDateString() : 'No activity yet' }}
          </p>
        </div>

        <div class="admin-certificates__card-actions no-print">
          <button class="button button-secondary" type="button" @click="openCertificate(student)">
            Open Certificate
          </button>
          <button class="button button-primary" type="button" @click="openCertificate(student, true)">
            Print Certificate
          </button>
        </div>
      </article>

      <article v-if="!certificateReadyStudents.length" class="page-card section-card">
        <p class="text-soft">
          No certificate-ready students match the current section filter yet.
        </p>
      </article>
    </section>
  </section>
</template>

<style scoped>
.admin-certificates__top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.admin-certificates__actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  align-items: end;
}

.admin-certificates__filter {
  min-width: 220px;
}

.admin-certificates__card {
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 26%),
    rgba(247, 251, 250, 0.92);
}

.admin-certificates__card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
</style>
