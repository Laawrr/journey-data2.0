<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import ProgressBar from '@/components/ProgressBar.vue'
import QuestCard from '@/components/QuestCard.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { MAIN_QUESTS, QUESTS } from '@/services/questCatalog'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'

const router = useRouter()
const authStore = useAuthStore()
const progressStore = useProgressStore()

const questCards = computed(() =>
  QUESTS.map((quest) => {
    const status = progressStore.getQuestStatus(quest.id)
    const locked = status === 'Locked'
    const actionLabel =
      quest.id === 'end-quest'
        ? progressStore.hasPassedJourney
          ? 'View Summary'
          : 'Start End Quest'
        : status === 'Completed'
          ? 'Review Quest'
          : status === 'In Progress'
            ? 'Continue Quest'
            : 'Start Quest'

    return {
      quest,
      status,
      locked,
      actionLabel,
      progressValue: progressStore.getQuestProgressValue(quest.id)
    }
  })
)

const currentStageLabel = computed(() => {
  if (progressStore.hasPassedJourney) {
    return 'Summary'
  }

  if (progressStore.isEndQuestUnlocked && !progressStore.progress.quests['end-quest']?.completed) {
    return 'END QUEST'
  }

  const nextQuest = MAIN_QUESTS.find((quest) => !progressStore.progress.quests[quest.id]?.completed)
  return nextQuest?.title || 'Quest 1'
})

function openQuest(quest) {
  if (quest.id === 'end-quest') {
    router.push(progressStore.hasPassedJourney ? { name: 'summary' } : { name: 'end-quest' })
    return
  }

  router.push({
    name: 'quest',
    params: {
      questId: quest.id
    }
  })
}

function replayIntro() {
  router.push({
    name: 'intro',
    query: {
      replay: '1'
    }
  })
}
</script>

<template>
  <section class="page-grid">
    <section class="page-card section-card split-layout dashboard-hero">
      <div class="stack-md">
        <span class="eyebrow">The Journey of the Center of Data</span>
        <div class="stack-sm">
          <h1 class="heading-lg">Welcome, {{ authStore.user?.fullName || 'Learner' }}.</h1>
          <p class="text-soft">
            Complete each quest in order. Only Quest 1 starts unlocked, and each new challenge opens
            after the previous one is completed.
          </p>
        </div>
        <div class="pill-row">
          <StatusBadge :status="progressStore.hasPassedJourney ? 'Completed' : 'In Progress'" />
          <span class="eyebrow">{{ authStore.user?.section || 'No class section added' }}</span>
          <span v-if="progressStore.isEndQuestUnlocked && !progressStore.hasPassedJourney" class="eyebrow">
            END QUEST unlocked
          </span>
        </div>
        <div class="dashboard-actions">
          <button class="button button-secondary" type="button" @click="replayIntro">
            Replay Intro Story
          </button>
        </div>
      </div>

      <div class="stack-md">
        <div class="stat-card stack-sm">
          <strong>Main Quest Progress</strong>
          <ProgressBar
            :value="progressStore.mainQuestProgressPercent"
            label="Main quests completed"
          />
        </div>
        <div class="info-grid">
          <article class="stat-card">
            <strong>{{ progressStore.completedQuestCount }}/{{ MAIN_QUESTS.length }}</strong>
            <p>Main quests passed</p>
          </article>
          <article class="stat-card">
            <strong>{{ progressStore.completedJourneyStageCount }}/{{ QUESTS.length }}</strong>
            <p>Journey stages completed</p>
          </article>
          <article class="stat-card">
            <strong>{{ currentStageLabel }}</strong>
            <p>Current stage</p>
          </article>
        </div>
      </div>
    </section>

    <section class="page-card section-card stack-lg">
      <div class="stack-sm">
        <h2 class="heading-md">Quest Progression</h2>
        <p class="text-soft">Choose a card below to start, continue, or review a quest.</p>
      </div>

      <div class="dashboard-grid">
        <QuestCard
          v-for="card in questCards"
          :key="card.quest.id"
          :quest="card.quest"
          :status="card.status"
          :progress-value="card.progressValue"
          :action-label="card.actionLabel"
          :locked="card.locked"
          @open="openQuest(card.quest)"
        />
      </div>
    </section>
  </section>
</template>

<style scoped>
.dashboard-hero {
  align-items: center;
}

.dashboard-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.stat-card p {
  margin: 0.35rem 0 0;
  color: var(--color-text-soft);
}
</style>
