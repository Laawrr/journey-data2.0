<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DialogueBox from '@/components/DialogueBox.vue'
import QuestThreeLesson from '@/components/quest/QuestThreeLesson.vue'
import QuestLayout from '@/components/QuestLayout.vue'
import QuestNarratorPanel from '@/components/quest/QuestNarratorPanel.vue'
import QuestSolutionPanel from '@/components/quest/QuestSolutionPanel.vue'
import QuestTutorialPanel from '@/components/quest/QuestTutorialPanel.vue'
import QuizForm from '@/components/QuizForm.vue'
import SummaryCard from '@/components/SummaryCard.vue'
import BadgePopup from '@/components/quest-feedback/BadgePopup.vue'
import CelebrationBurst from '@/components/quest-feedback/CelebrationBurst.vue'
import QuestCompleteBanner from '@/components/quest-feedback/QuestCompleteBanner.vue'
import QuestResultModal from '@/components/quest-feedback/QuestResultModal.vue'
import QuestTransitionOverlay from '@/components/quest-feedback/QuestTransitionOverlay.vue'
import { useQuestFeedback } from '@/composables/useQuestFeedback'
import { getDialoguePresentation, getQuestCast } from '@/data/questDialogueCast'
import { getQuestNarration, getQuestSolution, getQuestTutorial } from '@/data/questSupport'
import { QUEST_THREE_SCENES } from '@/data/questThreeLesson'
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
const isQuestThree = computed(() => quest.value?.id === 'quest-3')
const dialogueScenes = computed(() =>
  (quest.value?.dialogues || []).map((item, index) => getDialoguePresentation(item, index))
)
const questCast = computed(() => getQuestCast(quest.value?.dialogues || []))
const currentScene = ref(1)
const questThreeScene = computed(() => QUEST_THREE_SCENES[currentScene.value - 1] || QUEST_THREE_SCENES[0])
const questTutorial = computed(() => getQuestTutorial(quest.value?.id))
const questSolution = computed(() => getQuestSolution(quest.value?.id))
const questNarration = computed(() =>
  getQuestNarration(quest.value?.id, isQuestThree.value ? questThreeScene.value?.id : '')
)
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

function scrollQuestTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

function hydrateQuestState() {
  if (!quest.value || !questRecord.value) {
    submission.value = {}
    feedback.value = ''
    errorMessage.value = ''
    currentScene.value = 1
    return
  }

  submission.value = normalizeSubmission(quest.value, questRecord.value.answer)
  feedback.value = questRecord.value.completed ? quest.value.completionText : ''
  errorMessage.value = ''
  if (isQuestThree.value) {
    const savedScene = Number(submission.value.scenesRead || submission.value.currentScene || 1)
    currentScene.value = Math.min(QUEST_THREE_SCENES.length, Math.max(1, savedScene))
  } else {
    currentScene.value = 1
  }
  closeResultModal()
}

function buildQuestThreeSubmission(sceneNumber, overrides = {}) {
  return {
    currentScene: sceneNumber,
    scenesRead: sceneNumber,
    completedScenes: QUEST_THREE_SCENES.slice(0, sceneNumber).map((scene) => scene.title),
    lessonRead: sceneNumber >= QUEST_THREE_SCENES.length,
    finalHall: QUEST_THREE_SCENES[sceneNumber - 1]?.title || '',
    ...overrides
  }
}

async function bootstrapQuest() {
  if (!quest.value) {
    return
  }

  hydrateQuestState()
  scrollQuestTop()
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
      if (isQuestThree.value && currentScene.value < QUEST_THREE_SCENES.length) {
        errorMessage.value = 'Read all 3 scenes before completing Quest 3.'
        return
      }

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

async function handleQuestThreeAdvance() {
  if (!quest.value || !isQuestThree.value || isSubmitting.value) {
    return
  }

  if (isCompleted.value) {
    moveForward()
    return
  }

  const isFinalScene = currentScene.value >= QUEST_THREE_SCENES.length

  if (!isFinalScene) {
    const nextSceneNumber = currentScene.value + 1
    isSubmitting.value = true

    try {
      currentScene.value = nextSceneNumber
      submission.value = buildQuestThreeSubmission(nextSceneNumber, {
        lessonRead: false
      })
      await progressStore.saveQuestCheckpoint(quest.value.id, submission.value)
      scrollQuestTop()
    } finally {
      isSubmitting.value = false
    }

    return
  }

  errorMessage.value = ''
  feedback.value = ''
  isSubmitting.value = true

  try {
    submission.value = buildQuestThreeSubmission(QUEST_THREE_SCENES.length, {
      lessonRead: true,
      lessonSummary: 'Completed the Royal Hall of Knowledge lesson.'
    })
    await progressStore.completeQuest(quest.value.id, submission.value)
    scrollQuestTop()
    handleQuestSuccess(quest.value.completionText)
  } finally {
    isSubmitting.value = false
  }
}

function returnToDashboard() {
  router.push({ name: 'dashboard' })
}

function handleQuestThreeContinue() {
  if (isCompleted.value && nextQuest.value) {
    moveForward()
    return
  }

  returnToDashboard()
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
    <QuestThreeLesson
      v-if="isQuestThree"
      :quest="quest"
      :scene="questThreeScene"
      :current-scene="currentScene"
      :total-scenes="QUEST_THREE_SCENES.length"
      :status="questStatus"
      :progress-value="progressValue"
      :is-completed="isCompleted"
      :is-submitting="isSubmitting"
      :next-quest-label="nextQuest?.title || ''"
      :narrator="questNarration"
      :tutorial="questTutorial"
      :solution="questSolution"
      @advance="handleQuestThreeAdvance"
      @dashboard="returnToDashboard"
      @continue="handleQuestThreeContinue"
    />

    <QuestLayout
      v-else
      :quest="quest"
      :status="questStatus"
      :progress-value="progressValue"
      :attempts="questRecord?.attempts || 0"
    >
      <template #story>
        <div class="quest-story stack-md">
          <div class="quest-story__support-grid">
            <QuestNarratorPanel :narrator="questNarration" />
            <QuestTutorialPanel :tutorial="questTutorial" />
          </div>

          <div class="quest-story__intro">
            <div class="quest-story__lead-card">
              <span class="eyebrow">Scene Setup</span>
              <p class="quest-story__lead">{{ quest.storyLead }}</p>
              <p class="text-soft">
                Follow the speakers below, then use the data cards and task section to answer the
                challenge correctly.
              </p>
            </div>

            <div v-if="questCast.length" class="quest-story__cast">
              <article v-for="member in questCast" :key="member.speaker" class="quest-story__cast-card">
                <img class="quest-story__cast-image" :src="member.avatarSrc" :alt="member.speaker" />
                <div class="quest-story__cast-copy">
                  <strong>{{ member.speaker }}</strong>
                  <span>{{ member.role }}</span>
                </div>
              </article>
            </div>
          </div>

          <div class="quest-story__dialogues">
            <DialogueBox
              v-for="item in dialogueScenes"
              :key="`${item.speaker}-${item.text}`"
              :speaker="item.speaker"
              :text="item.text"
              :avatar-src="item.avatarSrc"
              :role="item.role"
              :tone="item.tone"
              :align="item.align"
            />
          </div>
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

          <SummaryCard
            v-if="isCompleted && questSolution"
            title="Correct answers and solution guide"
            description="Use this review block to compare your completed work with the intended reasoning."
            tone="accent"
          >
            <QuestSolutionPanel :solution="questSolution" />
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

.quest-story__intro {
  display: grid;
  gap: 1rem;
}

.quest-story__support-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.quest-story__lead-card {
  display: grid;
  gap: 0.8rem;
  padding: 1.15rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 40%),
    rgba(255, 255, 255, 0.75);
}

.quest-story__lead {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(1.2rem, 2.7vw, 1.7rem);
  color: var(--color-primary);
}

.quest-story__cast {
  display: grid;
  gap: 0.85rem;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
}

.quest-story__cast-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.8rem 0.9rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background: rgba(255, 255, 255, 0.72);
}

.quest-story__cast-image {
  width: 56px;
  height: 56px;
  object-fit: contain;
  flex: 0 0 auto;
}

.quest-story__cast-copy {
  display: grid;
  gap: 0.2rem;
}

.quest-story__cast-copy strong {
  color: var(--color-primary);
}

.quest-story__cast-copy span {
  color: var(--color-text-soft);
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.quest-story__dialogues {
  display: grid;
  gap: 1rem;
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
  .quest-story__support-grid {
    grid-template-columns: 1fr;
  }

  .quest-feedback__badges {
    top: 5rem;
    right: 0.75rem;
    left: 0.75rem;
    width: auto;
  }
}
</style>
