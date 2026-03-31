<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import ProgressBar from '@/components/ProgressBar.vue'
import QuestCard from '@/components/QuestCard.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { STORY_ASSETS } from '@/data/storyArtwork'
import { MAIN_QUESTS, QUESTS } from '@/services/questCatalog'
import { useAuthStore } from '@/stores/auth'
import { usePwaStore } from '@/stores/pwa'
import { useProgressStore } from '@/stores/progress'

const router = useRouter()
const authStore = useAuthStore()
const pwaStore = usePwaStore()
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
      attempts: progressStore.progress.quests[quest.id]?.attempts || 0,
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

async function installOfflineApp() {
  await pwaStore.promptInstall()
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
          <span class="eyebrow">@{{ authStore.user?.username || 'learner' }}</span>
          <span class="eyebrow">{{ authStore.user?.section || 'No class section added' }}</span>
          <span v-if="progressStore.isEndQuestUnlocked && !progressStore.hasPassedJourney" class="eyebrow">
            END QUEST unlocked
          </span>
        </div>
        <div class="dashboard-actions">
          <button
            v-if="pwaStore.isInstallAvailable && !pwaStore.isInstalled"
            class="button button-accent"
            type="button"
            @click="installOfflineApp"
          >
            Download Offline Version
          </button>
          <button class="button button-secondary" type="button" @click="replayIntro">
            Replay Intro Tutorial
          </button>
        </div>
        <p v-if="pwaStore.isInstalled" class="dashboard-offline-note">
          Offline version installed. Your cached quest progress stays available without a connection.
        </p>
      </div>

      <div class="stack-md dashboard-hero__art">
        <img class="dashboard-hero__clouds" :src="STORY_ASSETS.clouds" alt="" aria-hidden="true" />
        <img class="dashboard-hero__castle" :src="STORY_ASSETS.castle" alt="" aria-hidden="true" />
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
          :attempts="card.attempts"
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
  position: relative;
  overflow: hidden;
  align-items: center;
}

.dashboard-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.dashboard-offline-note {
  margin: 0;
  color: var(--color-text-soft);
  line-height: 1.6;
}

.stat-card p {
  margin: 0.35rem 0 0;
  color: var(--color-text-soft);
}

.dashboard-hero__art {
  position: relative;
  overflow: hidden;
  min-height: 320px;
  padding: 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.42);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.36), rgba(247, 251, 250, 0.18)),
    rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(16px) saturate(135%);
  -webkit-backdrop-filter: blur(16px) saturate(135%);
}

.dashboard-hero__clouds,
.dashboard-hero__castle {
  position: absolute;
  display: block;
  height: auto;
  max-width: none;
  pointer-events: none;
}

.dashboard-hero__clouds {
  top: 0;
  left: 50%;
  width: min(34rem, 120%);
  transform: translateX(-50%);
  opacity: 0.72;
}

.dashboard-hero__castle {
  bottom: 1.5rem;
  left: 50%;
  width: min(13rem, 42%);
  transform: translateX(-50%);
  opacity: 0.2;
}

.dashboard-hero__art :deep(.stat-card),
.dashboard-hero__art .info-grid {
  position: relative;
  z-index: 1;
}

@media (max-width: 860px) {
  .dashboard-hero__art {
    min-height: 260px;
  }
}

@media (max-width: 640px) {
  .dashboard-hero__art {
    min-height: 220px;
    padding: 0.85rem;
  }

  .dashboard-hero__castle {
    width: 8rem;
    bottom: 0.5rem;
  }
}
</style>
