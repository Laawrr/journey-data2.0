<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import InstallAppModal from '@/components/InstallAppModal.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import QuestCard from '@/components/QuestCard.vue'
import { STORY_ASSETS } from '@/data/storyArtwork'
import { MAIN_QUESTS, QUESTS } from '@/services/questManifest'
import { useAuthStore } from '@/stores/auth'
import { usePwaStore } from '@/stores/pwa'
import { useProgressStore } from '@/stores/progress'

const router = useRouter()
const authStore = useAuthStore()
const pwaStore = usePwaStore()
const progressStore = useProgressStore()

const showInstallModal = ref(false)
const isPreviewMode = computed(() => authStore.canBypassModuleLocks)
const previewRoleLabel = computed(() => authStore.previewRoleLabel || 'Teacher')
const dashboardGreetingName = computed(() => (isPreviewMode.value ? previewRoleLabel.value : 'Learner'))
const dashboardIntroText = computed(() =>
  isPreviewMode.value
    ? 'Preview the student module with every quest unlocked. Progress and answers are read-only in this mode.'
    : 'Complete each quest in order. Only Quest 1 starts unlocked, and each new challenge opens after the previous one is completed.'
)

const questCards = computed(() =>
  QUESTS.map((quest) => {
    const status = progressStore.getQuestStatus(quest.id)
    const locked = status === 'Locked'
    const actionLabel = authStore.canBypassModuleLocks
      ? quest.id === 'end-quest'
        ? 'Preview Ending'
        : 'Preview Quest'
      : quest.id === 'end-quest'
        ? progressStore.hasPassedJourney
          ? 'View Ending'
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
    return 'Completed'
  }

  if (progressStore.isEndQuestUnlocked && !progressStore.progress.quests['end-quest']?.completed) {
    return 'END QUEST'
  }

  const nextQuest = MAIN_QUESTS.find((quest) => !progressStore.progress.quests[quest.id]?.completed)
  return nextQuest?.title || 'Quest 1'
})

function openQuest(quest) {
  if (quest.id === 'end-quest') {
    router.push({ name: 'end-quest' })
    return
  }

  router.push({
    name: 'quest',
    params: { questId: quest.id }
  })
}

function replayIntro() {
  router.push({
    name: 'intro',
    query: { replay: '1' }
  })
}

function returnToAdminDashboard() {
  router.push({ name: 'admin-dashboard' })
}
</script>

<template>
  <section class="page-grid dashboard-page" :class="{ 'dashboard-page--preview': isPreviewMode }">
    <div v-if="isPreviewMode" class="preview-toolbar">
      <div class="teacher-preview-banner" role="status">
        {{ previewRoleLabel }} Preview Mode - all module content is unlocked and progress is read-only.
      </div>
      <button class="button button-secondary preview-toolbar__button" type="button" @click="returnToAdminDashboard">
        <span aria-hidden="true">←</span>
        Back to Admin Dashboard
      </button>
    </div>

    <section class="page-card section-card split-layout dashboard-hero">
      <div class="stack-md">
        <span class="eyebrow">The Journey of the Center of Data</span>
        <div class="stack-sm">
          <h1 class="heading-lg">
            Welcome, {{ isPreviewMode ? dashboardGreetingName : authStore.user?.fullName || 'Learner' }}.
          </h1>
          <p class="text-soft">
            {{ dashboardIntroText }}
          </p>
        </div>
        <div class="pill-row">
          <span class="eyebrow">{{ isPreviewMode ? `${previewRoleLabel} Preview` : progressStore.hasPassedJourney ? 'Completed' : 'In Progress' }}</span>
          <span class="eyebrow">@{{ authStore.user?.username || authStore.modulePreviewUser?.username || 'learner' }}</span>
          <span v-if="!isPreviewMode" class="eyebrow">{{ authStore.user?.section || 'No class section added' }}</span>
          <span v-if="!isPreviewMode && authStore.user?.grade" class="eyebrow">{{ authStore.user.grade }}</span>
          <span v-if="progressStore.isEndQuestUnlocked && !progressStore.hasPassedJourney" class="eyebrow">
            END QUEST unlocked
          </span>
        </div>
        <div class="dashboard-actions">
          <a
            class="button button-secondary dashboard-download-btn"
            href="/files/journey-module.pdf"
            download="Journey-to-the-Center-of-Data.pdf"
          >
            <svg
              class="dashboard-download-btn__icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download PDF
          </a>
          <button class="button button-secondary" type="button" @click="replayIntro">
            Replay Intro
          </button>
          <button
            v-if="!pwaStore.isInstalled && (!pwaStore.setupCompleted || pwaStore.isInstallAvailable)"
            class="button button-primary"
            type="button"
            @click="showInstallModal = true"
          >
            Install App
          </button>
        </div>
        <p v-if="authStore.isOfflineLocalSession" class="dashboard-offline-note">
          Device-only profile: progress and answers stay on this device. They are not sent to Google
          Sheets. Optional sync or merge with a classroom account is not automatic and would be a
          separate step.
        </p>
        <p v-else-if="pwaStore.isInstalled" class="dashboard-offline-note">
          App installed on this device for quicker access.
        </p>
        <p v-else-if="pwaStore.setupCompleted" class="dashboard-offline-note">
          App is set up for offline access on this device.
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
          :action-label="card.actionLabel"
          :locked="card.locked"
          @open="openQuest(card.quest)"
        />
      </div>
    </section>

    <InstallAppModal :open="showInstallModal" @close="showInstallModal = false" />
  </section>
</template>

<style scoped>
.dashboard-hero {
  position: relative;
  overflow: hidden;
  align-items: center;
}

.dashboard-page--preview {
  gap: 0.9rem;
}

.preview-toolbar {
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: -0.15rem;
}

.teacher-preview-banner {
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-height: 2.75rem;
  padding: 0.7rem 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(66, 133, 104, 0.24);
  background: rgba(167, 210, 203, 0.28);
  color: #28574d;
  font-weight: 800;
  line-height: 1.4;
}

.preview-toolbar__button {
  flex: 0 0 auto;
}

.dashboard-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.dashboard-download-btn {
  text-decoration: none;
  box-sizing: border-box;
}

.dashboard-download-btn__icon {
  flex-shrink: 0;
  width: 1.1em;
  height: 1.1em;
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
  .preview-toolbar {
    flex-direction: column;
  }

  .preview-toolbar__button {
    width: 100%;
  }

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
