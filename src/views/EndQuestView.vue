<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import ProgressBar from '@/components/ProgressBar.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import QuestNarratorPanel from '@/components/quest/QuestNarratorPanel.vue'
import QuestTutorialPanel from '@/components/quest/QuestTutorialPanel.vue'
import SummaryCard from '@/components/SummaryCard.vue'
import BadgePopup from '@/components/quest-feedback/BadgePopup.vue'
import CelebrationBurst from '@/components/quest-feedback/CelebrationBurst.vue'
import QuestCompleteBanner from '@/components/quest-feedback/QuestCompleteBanner.vue'
import QuestResultModal from '@/components/quest-feedback/QuestResultModal.vue'
import QuestTransitionOverlay from '@/components/quest-feedback/QuestTransitionOverlay.vue'
import { useQuestFeedback } from '@/composables/useQuestFeedback'
import { STORY_ASSETS } from '@/data/storyArtwork'
import { getQuestNarration, getQuestTutorial } from '@/data/questSupport'
import {
  getJourneyCompletionBanner,
  getQuestEntryScene,
  getQuestMilestoneBadge,
  getSummaryScene
} from '@/data/questMilestones'
import { GRADED_QUESTS, MAIN_QUESTS, getQuestById, QUESTS } from '@/services/questCatalog'
import { getQuestSubmissionSummary } from '@/services/questEngine'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'

const router = useRouter()
const authStore = useAuthStore()
const progressStore = useProgressStore()
const isFinishing = ref(false)
const {
  transitionScene,
  resultModal,
  activeBanner,
  badges,
  celebration,
  showTransitionScene,
  showResultModal,
  closeResultModal,
  showBanner,
  closeBanner,
  showBadge,
  dismissBadge,
  triggerCelebration
} = useQuestFeedback()

const allQuestResults = computed(() =>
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

const overallResultLabel = computed(() =>
  progressStore.hasPassedJourney ? 'PASSED' : 'Ready for final approval'
)
const mainQuestRangeLabel = computed(() => `Quest 1 to Quest ${MAIN_QUESTS[MAIN_QUESTS.length - 1]?.order || 1}`)
const gradedQuestLabel = computed(() =>
  GRADED_QUESTS.map((quest) => `Quest ${quest.order}`).join(', ')
)
const endQuestNarration = computed(() => getQuestNarration('end-quest'))
const endQuestTutorial = computed(() => getQuestTutorial('end-quest'))

const endQuestMessage = computed(() =>
  progressStore.hasPassedJourney
    ? 'END QUEST completed. The full journey is now marked as PASSED.'
    : `${authStore.user?.fullName || 'Learner'}, you completed ${mainQuestRangeLabel.value}. Review the full journey, then complete END QUEST to mark the overall result as PASSED.`
)

function wait(delay) {
  return new Promise((resolve) => window.setTimeout(resolve, delay))
}

onMounted(async () => {
  await progressStore.startQuest('end-quest')
  showTransitionScene(getQuestEntryScene(getQuestById('end-quest')))
})

async function openSummary() {
  closeResultModal()
  showTransitionScene(getSummaryScene(), 820)
  await wait(420)
  router.push({ name: 'summary' })
}

async function finishJourney() {
  if (isFinishing.value) {
    return
  }

  if (progressStore.hasPassedJourney) {
    await openSummary()
    return
  }

  isFinishing.value = true

  try {
    await progressStore.markJourneyPassed()
    triggerCelebration('final', 2200)
    showBadge(getQuestMilestoneBadge('end-quest'))
    showBanner(getJourneyCompletionBanner(), 4600)
    showResultModal({
      variant: 'success',
      title: 'Quest Cleared!',
      message: 'END QUEST completed. The full learning path is now marked as PASSED.',
      primaryLabel: 'View Final Summary',
      secondaryLabel: 'Stay on this page'
    })
  } finally {
    isFinishing.value = false
  }
}
</script>

<template>
  <section class="page-grid">
    <section class="page-card section-card stack-lg end-hero animate-fade-up" style="--delay: 0.02s">
      <span class="eyebrow">END QUEST</span>
      <div class="end-hero__top">
        <div class="stack-sm">
          <h1 class="heading-lg">The journey reaches its final gate.</h1>
          <p class="end-hero__text">{{ endQuestMessage }}</p>
        </div>
        <div class="end-badge">{{ overallResultLabel }}</div>
      </div>
      <div class="end-hero__scene" aria-hidden="true">
        <img class="end-hero__clouds" :src="STORY_ASSETS.clouds" alt="" />
        <img class="end-hero__castle" :src="STORY_ASSETS.castle" alt="" />
        <img class="end-hero__king" :src="STORY_ASSETS.kingSword" alt="" />
        <img class="end-hero__wizard" :src="STORY_ASSETS.wizard" alt="" />
      </div>

      <div class="summary-grid">
        <article class="stat-card">
          <strong>Overall Result</strong>
          <p>{{ overallResultLabel }}</p>
        </article>
        <article class="stat-card">
          <strong>Main Quests Passed</strong>
          <p>
            {{ progressStore.progress.journeySummary.passedMainQuests }}/{{
              progressStore.progress.journeySummary.totalMainQuests
            }}
          </p>
        </article>
        <article class="stat-card">
          <strong>Journey Stages Completed</strong>
          <p>
            {{ progressStore.progress.journeySummary.completedStages }}/{{
              progressStore.progress.journeySummary.totalStages
            }}
          </p>
        </article>
      </div>
    </section>

    <section class="page-card section-card stack-lg animate-fade-up" style="--delay: 0.1s">
      <div class="end-quest__support-grid">
        <QuestNarratorPanel :narrator="endQuestNarration" />
        <QuestTutorialPanel :tutorial="endQuestTutorial" />
      </div>

      <div class="stack-sm">
        <h2 class="heading-md">Final Score / Progress Summary</h2>
        <p class="text-soft">
          This summary is saved in state and is ready to sync to the backend with the rest of the
          learner progress.
        </p>
      </div>

      <div class="summary-grid">
        <SummaryCard title="Main Quest Score" :description="mainQuestRangeLabel">
          <ProgressBar
            :value="progressStore.progress.journeySummary.mainQuestPercent"
            label="Main quest score"
          />
        </SummaryCard>
        <SummaryCard title="Score Summary" :description="gradedQuestLabel">
          <p class="text-soft">Total score: {{ progressStore.progress.scores.totalScore }}</p>
          <p class="text-soft">Passed flag: {{ progressStore.progress.scores.passed ? 'YES' : 'NO' }}</p>
        </SummaryCard>
        <SummaryCard title="Journey Completion" description="All stages including END QUEST">
          <ProgressBar
            :value="progressStore.progress.journeySummary.progressPercent"
            label="Total journey progress"
          />
        </SummaryCard>
        <SummaryCard
          title="Save Status"
          description="Progress details update automatically whenever saving is available."
          tone="accent"
        >
          <p class="text-soft">
            Last saved state includes quest answers, completed statuses, and the final result record.
          </p>
        </SummaryCard>
      </div>
    </section>

    <section class="page-card section-card stack-lg animate-fade-up" style="--delay: 0.16s">
      <div class="stack-sm">
        <h2 class="heading-md">All Quest Results</h2>
        <p class="text-soft">
          Review the status of Quest 1 to END QUEST before marking the full journey as PASSED.
        </p>
      </div>

      <div class="summary-grid">
        <SummaryCard
          v-for="quest in allQuestResults"
          :key="quest.id"
          :eyebrow="quest.type === 'ending' ? 'Final Stage' : `Quest ${quest.order}`"
          :title="quest.title"
          :description="quest.description"
          :tone="quest.type === 'ending' ? 'accent' : 'default'"
        >
          <div class="stack-sm">
            <StatusBadge :status="quest.status" />
            <p class="text-soft">
              Passed: {{ quest.record?.passed ? 'Yes' : 'No' }} | Completed:
              {{ quest.record?.completed ? 'Yes' : 'No' }}
            </p>
            <ul class="summary-answer">
              <li v-for="line in quest.savedLines" :key="line">{{ line }}</li>
            </ul>
          </div>
        </SummaryCard>
      </div>
    </section>

    <section class="page-card section-card stack-md end-actions animate-fade-up" style="--delay: 0.22s">
      <h2 class="heading-md">Complete END QUEST</h2>
      <p class="text-soft">
        Completing this final step marks the journey as PASSED, updates the dashboard immediately,
        and unlocks the final summary page.
      </p>
      <div class="pill-row">
        <button class="button button-accent" type="button" :disabled="isFinishing" @click="finishJourney">
          {{
            isFinishing
              ? 'Finalizing Journey...'
              : progressStore.hasPassedJourney
                ? 'View Final Summary'
                : 'Mark Overall Result as PASSED'
          }}
        </button>
        <RouterLink class="button button-ghost" :to="{ name: 'dashboard' }">
          Back to Dashboard
        </RouterLink>
      </div>
    </section>

    <QuestTransitionOverlay
      :visible="transitionScene.visible"
      :eyebrow="transitionScene.eyebrow"
      :title="transitionScene.title"
      :subtitle="transitionScene.subtitle"
      :tone="transitionScene.tone"
    />

    <QuestCompleteBanner
      :open="activeBanner.open"
      :eyebrow="activeBanner.eyebrow"
      :title="activeBanner.title"
      :message="activeBanner.message"
      :tone="activeBanner.tone"
      @close="closeBanner"
    />

    <CelebrationBurst :key="celebration.key" :active="celebration.active" :variant="celebration.variant" />

    <div class="end-quest__badges" aria-live="polite">
      <TransitionGroup name="end-badge-stack">
        <BadgePopup
          v-for="badge in badges"
          :key="badge.id"
          :badge="badge"
          @close="dismissBadge(badge.id)"
        />
      </TransitionGroup>
    </div>

    <QuestResultModal
      :open="resultModal.open"
      :variant="resultModal.variant"
      :title="resultModal.title"
      :message="resultModal.message"
      :primary-label="resultModal.primaryLabel"
      :secondary-label="resultModal.secondaryLabel"
      @primary="openSummary"
      @secondary="closeResultModal"
    />
  </section>
</template>

<style scoped>
.end-hero {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.42), transparent 25%),
    radial-gradient(circle at bottom left, rgba(167, 210, 203, 0.28), transparent 28%),
    linear-gradient(180deg, rgba(135, 76, 98, 0.96), rgba(113, 61, 81, 0.94));
  color: #fffaf6;
}

.end-hero::after {
  content: '';
  position: absolute;
  inset: auto -40px -40px auto;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: rgba(242, 211, 136, 0.18);
}

.end-hero__top {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
}

.end-hero__text {
  margin: 0;
  line-height: 1.7;
  color: #fff6fb;
}

.end-badge {
  display: inline-grid;
  place-items: center;
  min-width: clamp(132px, 19vw, 170px);
  min-height: clamp(132px, 19vw, 170px);
  padding: 1rem;
  border-radius: 32px;
  background: rgba(242, 211, 136, 0.92);
  color: #5f4512;
  font-family: var(--font-heading);
  font-size: clamp(1.15rem, 2.2vw, 1.45rem);
  text-align: center;
  box-shadow: 0 18px 40px rgba(41, 26, 33, 0.22);
}

.end-hero__scene {
  position: relative;
  min-height: 220px;
  overflow: hidden;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.18);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.08)),
    rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(14px) saturate(135%);
  -webkit-backdrop-filter: blur(14px) saturate(135%);
}

.end-hero__clouds,
.end-hero__castle,
.end-hero__king,
.end-hero__wizard {
  position: absolute;
  display: block;
  height: auto;
  max-width: none;
  pointer-events: none;
}

.end-hero__clouds {
  top: 0;
  left: 50%;
  width: min(42rem, 120%);
  transform: translateX(-50%);
  opacity: 0.36;
}

.end-hero__castle {
  bottom: 0.5rem;
  left: 50%;
  width: min(11rem, 24%);
  transform: translateX(-50%);
  opacity: 0.3;
}

.end-hero__king {
  left: 6%;
  bottom: 0;
  width: min(9rem, 22%);
}

.end-hero__wizard {
  right: 9%;
  bottom: 0;
  width: min(8rem, 20%);
}

.summary-answer {
  margin: 0;
  padding-left: 1rem;
  color: var(--color-text-soft);
  line-height: 1.6;
}

.end-quest__support-grid {
  display: grid;
  gap: 1rem;
  align-items: start;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.end-actions {
  border: 1px solid rgba(242, 211, 136, 0.6);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.24), transparent 30%),
    rgba(255, 255, 255, 0.82);
}

.end-quest__badges {
  position: fixed;
  top: max(5.8rem, calc(env(safe-area-inset-top) + 5.2rem));
  right: 1rem;
  z-index: 63;
  width: min(360px, calc(100% - 1.5rem));
  display: grid;
  gap: 0.85rem;
}

.end-badge-stack-enter-active,
.end-badge-stack-leave-active {
  transition:
    opacity 220ms ease,
    transform 220ms ease;
}

.end-badge-stack-enter-from,
.end-badge-stack-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}

@media (max-width: 760px) {
  .end-quest__support-grid {
    grid-template-columns: 1fr;
  }

  .end-hero__top {
    grid-template-columns: 1fr;
  }

  .end-badge {
    justify-self: start;
  }

  .end-hero__scene {
    min-height: 150px;
  }

  .end-quest__badges {
    top: 5rem;
    right: 0.75rem;
    left: 0.75rem;
    width: auto;
  }
}
</style>
