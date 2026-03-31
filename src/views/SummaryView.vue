<script setup>
import { computed, onMounted } from 'vue'
import ProgressBar from '@/components/ProgressBar.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import SummaryCard from '@/components/SummaryCard.vue'
import { GRADED_QUESTS, MAIN_QUESTS, QUESTS } from '@/services/questCatalog'
import { getQuestSubmissionSummary } from '@/services/questEngine'
import { buildSummaryReport, downloadSummaryReport, printSummaryPage } from '@/services/summaryReport'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'

const authStore = useAuthStore()
const progressStore = useProgressStore()

const allQuestCards = computed(() =>
  QUESTS.map((quest) => {
    const record = progressStore.progress.quests[quest.id]

    return {
      ...quest,
      record,
      status: progressStore.getQuestStatus(quest.id),
      savedLines: getQuestSubmissionSummary(quest, record?.answer)
    }
  })
)

const finalSummary = computed(() => progressStore.progress.finalResult.summary || progressStore.progress.journeySummary)
const mainQuestRangeLabel = computed(() => `Quest 1 to Quest ${MAIN_QUESTS[MAIN_QUESTS.length - 1]?.order || 1}`)
const gradedQuestLabel = computed(() =>
  GRADED_QUESTS.map((quest) => `Quest ${quest.order}`).join(', ')
)

function handleDownloadReport() {
  const report = buildSummaryReport({
    user: authStore.user,
    progress: progressStore.progress,
    questCards: allQuestCards.value
  })

  downloadSummaryReport(report)
}

function handlePrintSummary() {
  printSummaryPage()
}

onMounted(async () => {
  await progressStore.loadFinalSummary(authStore.user)
})
</script>

<template>
  <section class="page-grid">
    <section class="page-card section-card stack-lg summary-hero">
      <span class="eyebrow">The Journey of the Center of Data</span>
      <div class="summary-hero__top">
        <div class="stack-sm">
          <h1 class="heading-lg">
            {{ authStore.user?.fullName }} completed The Journey of the Center of Data.
          </h1>
          <p class="text-soft summary-hero__text">
            Every quest from Quest 1 to END QUEST is summarized below, together with the final
            PASSED result and your completed learning path.
          </p>
        </div>
        <div class="passed-badge">PASSED</div>
      </div>

      <div class="summary-grid">
        <SummaryCard title="Overall Result" description="Journey completion status" tone="accent">
          <p class="summary-value">{{ progressStore.progress.finalResult.status }}</p>
        </SummaryCard>
        <SummaryCard title="Main Quest Score" :description="mainQuestRangeLabel">
          <ProgressBar :value="finalSummary.mainQuestPercent" label="Main quest score" />
          <p class="text-soft">
            {{ finalSummary.passedMainQuests }}/{{ finalSummary.totalMainQuests }} passed
          </p>
        </SummaryCard>
        <SummaryCard title="Total Progress" description="All stages including END QUEST">
          <ProgressBar :value="finalSummary.progressPercent" label="Journey completion" />
          <p class="text-soft">
            {{ finalSummary.completedStages }}/{{ finalSummary.totalStages }} completed
          </p>
        </SummaryCard>
        <SummaryCard title="Score Summary" :description="gradedQuestLabel">
          <p class="summary-value">{{ progressStore.progress.scores.totalScore }}</p>
          <p class="text-soft">Average score across {{ gradedQuestLabel }}</p>
        </SummaryCard>
        <SummaryCard title="Learner Profile" description="Saved learner information">
          <p class="text-soft">Username: {{ authStore.user?.username || 'Not set' }}</p>
          <p class="text-soft">Birthday: {{ authStore.user?.birthday || 'Not set' }}</p>
          <p class="text-soft">Section / Class: {{ authStore.user?.section || 'Not provided' }}</p>
        </SummaryCard>
      </div>
    </section>

    <section class="page-card section-card stack-lg">
      <div class="stack-sm">
        <h2 class="heading-md">All Quest Cards Summarized</h2>
        <p class="text-soft">
          Each stage shows its final status, passed indicator, and saved result summary.
        </p>
      </div>

      <div class="summary-grid">
        <SummaryCard
          v-for="quest in allQuestCards"
          :key="quest.id"
          :eyebrow="quest.type === 'ending' ? 'END QUEST' : `Quest ${quest.order}`"
          :title="quest.title"
          :description="quest.description"
          :tone="quest.type === 'ending' ? 'accent' : 'default'"
        >
          <div class="stack-sm">
            <div class="summary-card__status">
              <StatusBadge :status="quest.status" />
              <span class="summary-indicator">
                {{ quest.record?.passed ? 'Passed' : 'Not Passed' }}
              </span>
            </div>
            <ul class="summary-answer">
              <li v-for="line in quest.savedLines" :key="line">{{ line }}</li>
            </ul>
          </div>
        </SummaryCard>
      </div>
    </section>

    <section class="page-card section-card stack-md summary-footer">
      <h2 class="heading-md">Celebration Complete</h2>
      <p class="text-soft">
        The dashboard now reflects every final status immediately, including the completed END QUEST
        card and the overall PASSED result.
      </p>
      <div class="pill-row">
        <button class="button button-accent no-print" type="button" @click="handlePrintSummary">
          Print Summary
        </button>
        <button class="button button-secondary no-print" type="button" @click="handleDownloadReport">
          Download Report
        </button>
        <RouterLink class="button button-primary no-print" :to="{ name: 'dashboard' }">
          Return to Dashboard
        </RouterLink>
      </div>
    </section>
  </section>
</template>

<style scoped>
.summary-hero {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.38), transparent 24%),
    radial-gradient(circle at bottom left, rgba(167, 210, 203, 0.35), transparent 30%),
    linear-gradient(180deg, rgba(247, 251, 250, 0.94), rgba(222, 241, 238, 0.92));
}

.summary-hero__top {
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
}

.summary-hero__text {
  max-width: 56rem;
}

.passed-badge {
  display: inline-grid;
  place-items: center;
  min-width: clamp(132px, 20vw, 176px);
  min-height: clamp(132px, 20vw, 176px);
  padding: 1rem;
  border-radius: 32px;
  background: linear-gradient(180deg, var(--color-primary), #6d3850);
  color: #fff8fb;
  box-shadow: 0 20px 40px rgba(135, 76, 98, 0.26);
  font-family: var(--font-heading);
  font-size: clamp(1.4rem, 3vw, 1.85rem);
  letter-spacing: 0.04em;
  text-align: center;
}

.summary-value {
  margin: 0;
  color: var(--color-primary);
  font-family: var(--font-heading);
  font-size: 2rem;
}

.summary-card__status {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;
}

.summary-indicator {
  display: inline-flex;
  align-items: center;
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  background: rgba(242, 211, 136, 0.28);
  color: #6b4e13;
  font-weight: 800;
}

.summary-answer {
  margin: 0;
  padding-left: 1rem;
  color: var(--color-text-soft);
  line-height: 1.6;
}

.summary-footer {
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.22), transparent 28%),
    rgba(255, 255, 255, 0.78);
}

@media (max-width: 760px) {
  .summary-hero__top {
    grid-template-columns: 1fr;
  }

  .passed-badge {
    justify-self: start;
  }
}
</style>
