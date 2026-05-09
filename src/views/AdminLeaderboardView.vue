<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import AdminStatCard from '@/components/admin/AdminStatCard.vue'
import LeaderboardTable from '@/components/admin/LeaderboardTable.vue'
import { getLeaderboardData, getSectionSummaryData } from '@/services/adminService'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const filters = reactive({
  section: '',
  top: '10',
  passedOnly: false
})

const entries = ref([])
const sections = ref([])
const meta = ref(null)
const isLoading = ref(false)
const error = ref('')

let filterTimeoutId = 0

const topPerformer = computed(() => entries.value[0] || null)
const totalPassed = computed(() => entries.value.filter((entry) => entry.passed).length)
const averageScore = computed(() => {
  if (!entries.value.length) {
    return 0
  }

  return Math.round(
    entries.value.reduce((total, entry) => total + Number(entry.totalScore || 0), 0) / entries.value.length
  )
})

async function loadSections() {
  try {
    const result = await getSectionSummaryData(authStore.activeAdminUser)
    sections.value = (result.data || []).map((item) => item.section)
  } catch (loadError) {
    sections.value = []
  }
}

async function loadLeaderboard() {
  isLoading.value = true
  error.value = ''

  try {
    const result = await getLeaderboardData(authStore.activeAdminUser, {
      section: filters.section,
      top: filters.top,
      passedOnly: filters.passedOnly
    })

    entries.value = result.data || []
    meta.value = result.meta
  } catch (loadError) {
    error.value = loadError.message || 'Unable to load the leaderboard.'
  } finally {
    isLoading.value = false
  }
}

function scheduleLoad() {
  window.clearTimeout(filterTimeoutId)
  filterTimeoutId = window.setTimeout(() => {
    loadLeaderboard()
  }, 220)
}

function handleOnline() {
  loadSections()
  loadLeaderboard()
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
  loadLeaderboard()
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
      <div class="admin-leaderboard__top page-head">
        <div class="stack-sm">
          <span class="eyebrow">Leaderboard</span>
          <h2 class="heading-md">Rank learners by score and completion</h2>
          <p class="text-soft">
            Use section filters, passed-only mode, and top ranges to present classroom rankings in a
            clean thesis-ready view.
          </p>
          <p v-if="meta?.warning" class="error-text">{{ meta.warning }}</p>
          <p v-if="error" class="error-text">{{ error }}</p>
        </div>

        <button class="button button-secondary no-print" type="button" @click="loadLeaderboard">
          {{ isLoading ? 'Refreshing...' : 'Refresh Leaderboard' }}
        </button>
      </div>

      <section class="admin-leaderboard__filters">
        <label class="field-group">
          <span class="field-label">Section</span>
          <select v-model="filters.section" class="field-input">
            <option value="">All Sections</option>
            <option v-for="section in sections" :key="section" :value="section">{{ section }}</option>
          </select>
        </label>

        <label class="field-group">
          <span class="field-label">Top Range</span>
          <select v-model="filters.top" class="field-input">
            <option value="10">Top 10</option>
            <option value="20">Top 20</option>
            <option value="all">All Students</option>
          </select>
        </label>

        <label class="field-group">
          <span class="field-label">Passed Mode</span>
          <select
            :value="filters.passedOnly ? 'yes' : 'no'"
            class="field-input"
            @change="filters.passedOnly = $event.target.value === 'yes'"
          >
            <option value="no">Include All</option>
            <option value="yes">Passed Only</option>
          </select>
        </label>
      </section>

      <div class="summary-grid">
        <AdminStatCard
          title="Visible Rankings"
          :value="entries.length"
          description="Leaderboard rows currently shown after applying the filters."
        />
        <AdminStatCard
          title="Passed Entries"
          :value="totalPassed"
          description="Rows in the current ranking that already reached PASSED."
          tone="accent"
        />
        <AdminStatCard
          title="Average Score"
          :value="averageScore"
          description="Average total score across the currently visible leaderboard."
          tone="secondary"
        />
        <AdminStatCard
          title="Top Performer"
          :value="topPerformer?.fullName || 'No data yet'"
          :description="topPerformer ? `${topPerformer.section} | ${topPerformer.totalScore} points` : 'Leaderboard data will appear here after loading.'"
          tone="default"
        />
      </div>
    </section>

    <LeaderboardTable :entries="entries" />
  </section>
</template>

<style scoped>
.admin-leaderboard__top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.admin-leaderboard__filters {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}
</style>
