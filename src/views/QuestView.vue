<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DialogueBox from '@/components/DialogueBox.vue'
import QuestLayout from '@/components/QuestLayout.vue'
import QuizForm from '@/components/QuizForm.vue'
import SummaryCard from '@/components/SummaryCard.vue'
import BadgePopup from '@/components/quest-feedback/BadgePopup.vue'
import CelebrationBurst from '@/components/quest-feedback/CelebrationBurst.vue'
import QuestCompleteBanner from '@/components/quest-feedback/QuestCompleteBanner.vue'
import QuestResultModal from '@/components/quest-feedback/QuestResultModal.vue'
import QuestTransitionOverlay from '@/components/quest-feedback/QuestTransitionOverlay.vue'
import { useQuestFeedback } from '@/composables/useQuestFeedback'
import {
  getForwardScene,
  getQuestCompletionBanner,
  getQuestEntryScene,
  getQuestMilestoneBadge
} from '@/data/questMilestones'
import { getNextQuest, getQuestById, MAIN_QUESTS } from '@/services/questCatalog'
import {
  evaluateQuestSubmission,
  getQuestSubmissionSummary,
  normalizeSubmission
} from '@/services/questEngine'
import { useProgressStore } from '@/stores/progress'

const route = useRoute()
const router = useRouter()
const progressStore = useProgressStore()

const submission = ref({})
const feedback = ref('')
const errorMessage = ref('')
const isSubmitting = ref(false)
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

const quest = computed(() => getQuestById(String(route.params.questId)))
const questRecord = computed(() => (quest.value ? progressStore.progress.quests[quest.value.id] : null))
const questStatus = computed(() => (quest.value ? progressStore.getQuestStatus(quest.value.id) : 'Locked'))
const isCompleted = computed(() => Boolean(questRecord.value?.completed))
const progressValue = computed(() => (quest.value ? progressStore.getQuestProgressValue(quest.value.id) : 0))
const nextQuest = computed(() => {
  if (!quest.value) {
    return null
  }

  const nextMainQuest = getNextQuest(quest.value.id)
  if (nextMainQuest) {
    return nextMainQuest
  }

  return quest.value.order === MAIN_QUESTS.length
    ? {
        id: 'end-quest',
        title: 'END QUEST'
      }
    : null
})

const submitLabel = computed(() => {
  if (!quest.value) {
    return 'Submit'
  }

  if (isCompleted.value) {
    return 'Quest Completed'
  }

  if (isSubmitting.value) {
    return 'Checking...'
  }

  return quest.value.task.submitLabel
})

const completionPrimaryLabel = computed(() => {
  if (!nextQuest.value) {
    return 'Return to Dashboard'
  }

  if (nextQuest.value.id === 'end-quest') {
    return 'Go to End Quest'
  }

  return `Go to ${nextQuest.value.title}`
})

function wait(delay) {
  return new Promise((resolve) => window.setTimeout(resolve, delay))
}

function hydrateQuestState() {
  if (!quest.value || !questRecord.value) {
    submission.value = {}
    feedback.value = ''
    errorMessage.value = ''
    return
  }

  submission.value = normalizeSubmission(quest.value, questRecord.value.answer)
  feedback.value = questRecord.value.completed ? quest.value.completionText : ''
  errorMessage.value = ''
  closeResultModal()
}

async function bootstrapQuest() {
  if (!quest.value) {
    return
  }

  hydrateQuestState()
  await progressStore.startQuest(quest.value.id)
  showTransitionScene(getQuestEntryScene(quest.value))
}

function handleQuestSuccess(message) {
  feedback.value = message
  errorMessage.value = ''

  const badge = getQuestMilestoneBadge(quest.value?.id)
  const completionBanner = getQuestCompletionBanner(quest.value, nextQuest.value)

  if (badge) {
    showBadge(badge)
  }

  if (completionBanner) {
    showBanner(completionBanner, nextQuest.value?.id === 'end-quest' ? 4200 : 3600)
  }

  triggerCelebration(nextQuest.value?.id === 'end-quest' ? 'final' : 'success')
  showResultModal({
    variant: 'success',
    title: nextQuest.value?.id === 'end-quest' ? 'Quest Cleared!' : 'Correct Answer!',
    message,
    primaryLabel: completionPrimaryLabel.value,
    secondaryLabel: 'Stay on this page'
  })
}

async function handleSubmit() {
  if (!quest.value || !questRecord.value || isCompleted.value) {
    return
  }

  errorMessage.value = ''
  feedback.value = ''
  isSubmitting.value = true

  try {
    if (quest.value.task.mode === 'discussion') {
      await progressStore.completeQuest(quest.value.id, { markedComplete: true })
      handleQuestSuccess(quest.value.completionText)
      return
    }

    const evaluation = evaluateQuestSubmission(quest.value, submission.value)

    if (!evaluation.passed) {
      progressStore.recordAttempt(quest.value.id, submission.value)
      errorMessage.value = evaluation.message
      showResultModal({
        variant: 'retry',
        title: 'Not Quite Yet',
        message: evaluation.message,
        primaryLabel: 'Try Again',
        secondaryLabel: 'Review the Task'
      })
      return
    }

    await progressStore.completeQuest(quest.value.id, submission.value)
    handleQuestSuccess(evaluation.message)
  } finally {
    isSubmitting.value = false
  }
}

function handleResultSecondary() {
  closeResultModal()
}

async function moveForward() {
  closeResultModal()
  showTransitionScene(getForwardScene(nextQuest.value), 760)
  await wait(420)

  if (!nextQuest.value) {
    router.push({ name: 'dashboard' })
    return
  }

  if (nextQuest.value.id === 'end-quest') {
    router.push({ name: 'end-quest' })
    return
  }

  router.push({
    name: 'quest',
    params: {
      questId: nextQuest.value.id
    }
  })
}

function handleResultPrimary() {
  if (resultModal.variant === 'retry') {
    closeResultModal()
    return
  }

  moveForward()
}

onMounted(bootstrapQuest)

watch(
  () => route.params.questId,
  async () => {
    await bootstrapQuest()
  }
)
</script>

<template>
  <section v-if="quest">
    <QuestLayout
      :quest="quest"
      :status="questStatus"
      :progress-value="progressValue"
      :attempts="questRecord?.attempts || 0"
    >
      <template #story>
        <div class="stack-md">
          <DialogueBox
            v-for="item in quest.dialogues"
            :key="`${item.speaker}-${item.text}`"
            :speaker="item.speaker"
            :text="item.text"
          />
        </div>
      </template>

      <template #data>
        <div class="quest-data-grid">
          <SummaryCard
            v-for="card in quest.dataCards"
            :key="card.title"
            :title="card.title"
            :tone="card.tone || 'default'"
          >
            <ul class="quest-list">
              <li v-for="item in card.items" :key="item">{{ item }}</li>
            </ul>
          </SummaryCard>
        </div>
      </template>

      <template #task>
        <div class="stack-md">
          <SummaryCard
            v-if="quest.task.mode === 'discussion'"
            title="Discussion-ready content area"
            description="This quest has no graded quiz. Use this block for discussion, reading, or teacher notes."
            tone="secondary"
          >
            <div class="discussion-placeholder">
              This discussion quest is intentionally blank and ready for future discussion text.
            </div>
          </SummaryCard>

          <QuizForm
            v-else
            v-model="submission"
            :fields="quest.task.fields"
            :disabled="isSubmitting || isCompleted"
            :submit-label="submitLabel"
            @submit="handleSubmit"
          />

          <button
            v-if="quest.task.mode === 'discussion'"
            class="button button-primary"
            type="button"
            :disabled="isSubmitting || isCompleted"
            @click="handleSubmit"
          >
            {{ submitLabel }}
          </button>

          <span v-if="errorMessage" class="error-text">{{ errorMessage }}</span>
          <span v-else-if="feedback" class="success-text">{{ feedback }}</span>

          <SummaryCard
            v-if="isCompleted"
            title="Saved submission"
            description="Your latest completed response is stored in localStorage and synced when available."
            tone="accent"
          >
            <ul class="quest-list">
              <li v-for="item in getQuestSubmissionSummary(quest, questRecord?.answer)" :key="item">
                {{ item }}
              </li>
            </ul>
          </SummaryCard>

          <div class="pill-row">
            <RouterLink class="button button-ghost" :to="{ name: 'dashboard' }">
              Return to Dashboard
            </RouterLink>

            <button
              v-if="isCompleted && nextQuest?.id === 'end-quest'"
              class="button button-accent"
              type="button"
              @click="moveForward"
            >
              Go to End Quest
            </button>

            <button
              v-else-if="isCompleted && nextQuest"
              class="button button-accent"
              type="button"
              @click="moveForward"
            >
              Continue to {{ nextQuest.title }}
            </button>
          </div>
        </div>
      </template>
    </QuestLayout>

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

    <div class="quest-feedback__badges" aria-live="polite">
      <TransitionGroup name="badge-stack">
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
      @primary="handleResultPrimary"
      @secondary="handleResultSecondary"
    />
  </section>
</template>

<style scoped>
.quest-data-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}

.quest-list {
  margin: 0;
  padding-left: 1.1rem;
  display: grid;
  gap: 0.55rem;
  color: var(--color-text);
  line-height: 1.6;
}

.discussion-placeholder {
  min-height: 140px;
  padding: 1rem;
  border-radius: var(--radius-lg);
  border: 1px dashed rgba(135, 76, 98, 0.24);
  background: rgba(255, 255, 255, 0.5);
  color: var(--color-text-soft);
}

.quest-feedback__badges {
  position: fixed;
  top: 5.8rem;
  right: 1rem;
  z-index: 63;
  width: min(360px, calc(100% - 1.5rem));
  display: grid;
  gap: 0.85rem;
}

.badge-stack-enter-active,
.badge-stack-leave-active {
  transition:
    opacity 220ms ease,
    transform 220ms ease;
}

.badge-stack-enter-from,
.badge-stack-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}

@media (max-width: 760px) {
  .quest-feedback__badges {
    top: 5rem;
    right: 0.75rem;
    left: 0.75rem;
    width: auto;
  }
}
</style>
