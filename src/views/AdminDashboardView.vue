<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import ProgressBar from '@/components/ProgressBar.vue'
import AdminStatCard from '@/components/admin/AdminStatCard.vue'
import RecentActivityPanel from '@/components/admin/RecentActivityPanel.vue'
import SectionSummaryCard from '@/components/admin/SectionSummaryCard.vue'
import { getAdminSummaryData } from '@/services/adminService'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const summary = ref(null)
const meta = ref(null)
const isLoading = ref(false)
const error = ref('')

const statCards = computed(() => {
  if (!summary.value) {
    return []
  }

  return [
    {
      title: 'Total Students',
      value: summary.value.totalStudents,
      description: 'All learner records currently available in the admin panel.',
      tone: 'default'
    },
    {
      title: 'Passed Students',
      value: summary.value.passedStudents,
      description: 'Students who reached PASSED and completed the full learning path.',
      tone: 'accent'
    },
    {
      title: 'Banned Accounts',
      value: summary.value.bannedStudents,
      description: 'Student accounts currently blocked from signing in.',
      tone: 'secondary'
    },
    {
      title: 'In Progress',
      value: summary.value.inProgressStudents,
      description: 'Learners still moving through the quest progression.',
      tone: 'secondary'
    },
    {
      title: 'Average Score',
      value: summary.value.averageTotalScore,
      description: 'Average total score across the graded quests.',
      tone: 'default'
    },
    {
      title: 'Most Completed Quest',
      value: summary.value.mostCompletedQuest?.questTitle || 'No data yet',
      description: `${summary.value.mostCompletedQuest?.completed || 0} learners completed this quest.`,
      tone: 'accent'
    },
    {
      title: 'Least Completed Quest',
      value: summary.value.leastCompletedQuest?.questTitle || 'No data yet',
      description: `${summary.value.leastCompletedQuest?.completed || 0} learners completed this quest.`,
      tone: 'secondary'
    },
    {
      title: 'END QUEST Finished',
      value: summary.value.endQuestCompletedStudents,
      description: 'Students who already completed the final journey checkpoint.',
      tone: 'default'
    }
  ]
})

const questOverview = computed(() => summary.value?.questOverview || [])
const sectionSummary = computed(() => summary.value?.sectionSummary || [])
const recentActivity = computed(() => summary.value?.recentActivity || [])

async function loadSummary() {
  isLoading.value = true
  error.value = ''

  try {
    const result = await getAdminSummaryData(authStore.user)
    summary.value = result.data
    meta.value = result.meta
  } catch (loadError) {
    error.value = loadError.message || 'Unable to load the admin summary.'
  } finally {
    isLoading.value = false
  }
}

function handleOnline() {
  loadSummary()
}

function getQuestCompletionPercent(quest) {
  if (!summary.value?.totalStudents) {
    return 0
  }

  return Math.round((Number(quest.completed || 0) / Number(summary.value.totalStudents || 1)) * 100)
}

onMounted(() => {
  loadSummary()
  window.addEventListener('online', handleOnline)
})

onBeforeUnmount(() => {
  window.removeEventListener('online', handleOnline)
})
</script>

<template>
  <section class="page-grid">
    <section class="page-card section-card stack-md">
      <div class="admin-dashboard__top page-head">
        <div class="stack-sm">
          <span class="eyebrow">Admin Overview</span>
          <h2 class="heading-md">Classroom monitoring at a glance</h2>
          <p class="text-soft">
            Review totals, check quest completion patterns, and watch recent learner updates from
            one dashboard.
          </p>
          <p v-if="meta?.warning" class="error-text">{{ meta.warning }}</p>
          <p v-if="error" class="error-text">{{ error }}</p>
        </div>

        <button class="button button-secondary no-print" type="button" @click="loadSummary">
          {{ isLoading ? 'Refreshing...' : 'Refresh Summary' }}
        </button>
      </div>

      <div v-if="summary" class="summary-grid">
        <AdminStatCard
          v-for="card in statCards"
          :key="card.title"
          :title="card.title"
          :value="card.value"
          :description="card.description"
          :tone="card.tone"
        />
      </div>
    </section>

    <section class="page-card section-card stack-lg">
      <div class="stack-sm">
        <h2 class="heading-md">Quest Completion Overview</h2>
        <p class="text-soft">
          These cards show how many learners completed each quest and how many are currently active.
        </p>
      </div>

      <div class="dashboard-grid">
        <article v-for="quest in questOverview" :key="quest.questId" class="stat-card stack-sm">
          <div class="stack-sm">
            <span class="eyebrow">{{ quest.questId === 'end-quest' ? 'END QUEST' : 'Quest Progress' }}</span>
            <h3 class="heading-sm">{{ quest.questTitle }}</h3>
          </div>

          <ProgressBar
            :value="getQuestCompletionPercent(quest)"
            :label="`${quest.completed} completed`"
          />

          <div class="admin-dashboard__quest-meta">
            <span>Completed: {{ quest.completed }}</span>
            <span>In Progress: {{ quest.inProgress }}</span>
          </div>
        </article>

        <article v-if="!questOverview.length" class="stat-card">
          <p class="text-soft">Quest completion data will appear here after student records load.</p>
        </article>
      </div>
    </section>

    <section class="page-grid admin-dashboard__bottom">
      <div class="page-card section-card stack-lg">
        <div class="stack-sm">
          <h2 class="heading-md">Section Summary</h2>
          <p class="text-soft">
            Compare how sections are performing, which groups are still in progress, and where
            certificates are already available.
          </p>
        </div>

        <div class="summary-grid">
          <SectionSummaryCard v-for="item in sectionSummary" :key="item.section" :item="item" />
          <article v-if="!sectionSummary.length" class="stat-card">
            <p class="text-soft">Section-based monitoring will appear after student data loads.</p>
          </article>
        </div>
      </div>

      <RecentActivityPanel :activities="recentActivity" />
    </section>
  </section>
</template>

<style scoped>
.admin-dashboard__top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.admin-dashboard__quest-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  color: var(--color-text-soft);
  font-weight: 700;
}

.admin-dashboard__bottom {
  grid-template-columns: minmax(0, 1.2fr) minmax(320px, 0.8fr);
  align-items: start;
}

@media (max-width: 980px) {
  .admin-dashboard__bottom {
    grid-template-columns: 1fr;
  }
}
</style>
