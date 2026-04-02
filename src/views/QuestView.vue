<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DialogueBox from '@/components/DialogueBox.vue'
import QuestThreeLesson from '@/components/quest/QuestThreeLesson.vue'
import QuestFloatingNarration from '@/components/quest/QuestFloatingNarration.vue'
import QuestLayout from '@/components/QuestLayout.vue'
import QuestAssessmentPanel from '@/components/quest/QuestAssessmentPanel.vue'
import QuestCalculator from '@/components/quest/QuestCalculator.vue'
import QuestQuizLauncher from '@/components/quest/QuestQuizLauncher.vue'
import SummaryCard from '@/components/SummaryCard.vue'
import QuestCompleteBanner from '@/components/quest-feedback/QuestCompleteBanner.vue'
import QuestResultModal from '@/components/quest-feedback/QuestResultModal.vue'
import { useQuestFeedback } from '@/composables/useQuestFeedback'
import { getDialoguePresentation, getQuestCast } from '@/data/questDialogueCast'
import {
  QUEST_THREE_SCENES,
  getQuestThreeCurrentSceneOrder,
  getQuestThreeReadCount,
  getQuestThreeSceneByOrder,
  getQuestThreeSceneBySlug,
  getQuestThreeSceneSlug
} from '@/data/questThreeLesson'
import {
  getQuestCompletionBanner
} from '@/data/questMilestones'
import { getNextQuest, getQuestById, MAIN_QUESTS } from '@/services/questCatalog'
import {
  evaluateQuestSubmission,
  normalizeSubmission
} from '@/services/questEngine'
import {
  ensureQuestContentLoaded,
  getQuestContentDefinition,
  isSheetBackedQuest,
  questContentState
} from '@/services/questContent'
import { useProgressStore } from '@/stores/progress'

const route = useRoute()
const router = useRouter()
const progressStore = useProgressStore()

const submission = ref({})
const feedback = ref('')
const errorMessage = ref('')
const isSubmitting = ref(false)
const isQuestLoading = ref(true)
const hasQuizStarted = ref(false)
const isQuizLauncherOpen = ref(false)
const hasLoadedSavedSubmission = ref(false)
const questPageRef = ref(null)
const taskContentRef = ref(null)
/** Shared with QuestFloatingNarration (v-model:panel-open) — same ref for teleported Read button and narration panel */
const narrationPanelOpen = ref(false)
let bootstrapSequence = 0
const {
  resultModal,
  activeBanner,
  showResultModal,
  closeResultModal,
  showBanner,
  closeBanner
} = useQuestFeedback()

const quest = computed(() => getQuestById(String(route.params.questId)))
const questRecord = computed(() => (quest.value ? progressStore.progress.quests[quest.value.id] : null))
const questStatus = computed(() => (quest.value ? progressStore.getQuestStatus(quest.value.id) : 'Locked'))
const isCompleted = computed(() => Boolean(questRecord.value?.completed))
const progressValue = computed(() => (quest.value ? progressStore.getQuestProgressValue(quest.value.id) : 0))
const isQuestThree = computed(() => quest.value?.id === 'quest-3')
const showQuestCalculator = computed(() => ['quest-2', 'quest-4'].includes(quest.value?.id || ''))
const isAssessmentQuest = computed(() => quest.value?.task?.mode === 'assessment')
const isQuizQuest = computed(() => ['form', 'assessment'].includes(quest.value?.task?.mode || ''))
const taskContent = computed(() => (quest.value ? getQuestContentDefinition(quest.value.id) : null))
const contentLoading = computed(() => questContentState.isLoading)
const contentError = computed(() => questContentState.lastError)
const taskUnavailableMessage = computed(() => {
  if (isQuestThree.value) {
    return ''
  }

  if (isSheetBackedQuest(quest.value?.id) && questContentState.offlineBlocked) {
    return (
      questContentState.lastError ||
      'Quest content is not available offline yet. Connect once while signed in to download activities.'
    )
  }

  if (contentLoading.value) {
    return 'Loading this chapter task.'
  }

  if (contentError.value) {
    return contentError.value
  }

  if (!taskContent.value?.questions?.length) {
    return 'This chapter has no task steps yet.'
  }

  return ''
})
const dialogueScenes = computed(() =>
  (quest.value?.dialogues || []).map((item, index) => getDialoguePresentation(item, index))
)
const questCast = computed(() => getQuestCast(quest.value?.dialogues || []))
const currentScene = ref(1)
const questThreeScene = computed(() => getQuestThreeSceneByOrder(currentScene.value))
const questThreeReadCount = computed(() =>
  getQuestThreeReadCount(submission.value, Boolean(isCompleted.value))
)
const currentResult = computed(
  () =>
    questRecord.value?.answer?.assessmentResult ||
    questRecord.value?.answer?.gradingResult ||
    submission.value.assessmentResult ||
    submission.value.gradingResult ||
    null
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
    return 'Chapter Finished'
  }

  if (isSubmitting.value) {
    return 'Checking your work...'
  }

  return quest.value.task.submitLabel
})

const completionPrimaryLabel = computed(() => {
  if (!nextQuest.value) {
    return 'Back to Quest Map'
  }

  if (nextQuest.value.id === 'end-quest') {
    return 'Open End Quest'
  }

  return `Open ${nextQuest.value.title}`
})
const quizQuestionCount = computed(() => taskContent.value?.questions?.length || 0)
const quizFormatLabel = computed(() => {
  if (!taskContent.value?.questions?.length) {
    return 'Guided steps'
  }

  const renderTypes = new Set(taskContent.value.questions.map((question) => question.renderType))
  const hasChoice = renderTypes.has('radio')
  const hasShort = renderTypes.has('text')
  const hasLong = renderTypes.has('textarea')
  const hasMath = taskContent.value.questions.some((question) => question.isMathEnabled)

  if (hasChoice && hasMath) {
    return 'Choice, writing, and math'
  }

  if (hasChoice && hasLong) {
    return 'Choice and writing'
  }

  if (hasChoice && hasShort) {
    return 'Choice and short answers'
  }

  if (hasLong) {
    return 'Writing'
  }

  if (hasMath) {
    return 'Math and short answers'
  }

  if (hasShort) {
    return 'Short answers'
  }

  return 'Guided steps'
})
const quizLauncherSubtitle = computed(() =>
  quest.value?.task?.launcherSubtitle ||
  (isAssessmentQuest.value
    ? 'Read the final check. Then answer each question.'
    : 'Open the task when you are ready.')
)
const quizLauncherReminder = computed(() =>
  quest.value?.task?.launcherReminder ||
  (isAssessmentQuest.value ? 'Answer every required question before you submit.' : '')
)
const hasSavedQuizProgress = computed(() => {
  if (!isQuizQuest.value || !submission.value || typeof submission.value !== 'object') {
    return false
  }

  return Object.entries(submission.value).some(
    ([key, value]) => !['assessmentResult', 'gradingResult'].includes(key) && hasSubmissionValue(value)
  )
})
const showQuizLauncher = computed(
  () => isQuizQuest.value && !isCompleted.value && !hasQuizStarted.value && taskContent.value?.questions?.length
)
const showQuizAssessment = computed(
  () =>
    Boolean(taskContent.value?.questions?.length) &&
    !showQuizLauncher.value &&
    (!isCompleted.value || isQuizQuest.value)
)
const questLoadingTitle = computed(() => quest.value?.pageTitle || quest.value?.title || 'Loading Quest')

function hasSubmissionValue(value) {
  if (Array.isArray(value)) {
    return value.length > 0
  }

  if (value && typeof value === 'object') {
    return Object.entries(value).some(
      ([key, item]) => !['assessmentResult', 'gradingResult'].includes(key) && hasSubmissionValue(item)
    )
  }

  return String(value || '').trim().length > 0
}

function hasSavedResponse(answer) {
  if (!answer || typeof answer !== 'object' || Array.isArray(answer)) {
    return hasSubmissionValue(answer)
  }

  return Object.entries(answer).some(
    ([key, value]) => !['assessmentResult', 'gradingResult'].includes(key) && hasSubmissionValue(value)
  )
}

function scrollQuestTop(behavior = 'auto') {
  window.scrollTo({
    top: 0,
    behavior
  })
}

function resolveQuestThreeRouteSceneOrder() {
  const routeScene = getQuestThreeSceneBySlug(String(route.params.sceneSlug || ''))
  if (routeScene) {
    return routeScene.order
  }

  return getQuestThreeCurrentSceneOrder(submission.value, Boolean(isCompleted.value))
}

function hydrateQuestState() {
  if (!quest.value || !questRecord.value) {
    submission.value = {}
    feedback.value = ''
    errorMessage.value = ''
    hasLoadedSavedSubmission.value = false
    currentScene.value = 1
    hasQuizStarted.value = false
    isQuizLauncherOpen.value = false
    return
  }

  submission.value = normalizeSubmission(quest.value, questRecord.value.answer, taskContent.value)
  hasLoadedSavedSubmission.value = Boolean(questRecord.value.completed && hasSavedResponse(questRecord.value.answer))
  feedback.value = hasLoadedSavedSubmission.value
    ? ''
    : questRecord.value.completed
      ? questRecord.value.answer?.assessmentResult?.message ||
        questRecord.value.answer?.gradingResult?.message ||
        quest.value.completionText
      : ''
  errorMessage.value = ''
  if (isQuestThree.value) {
    currentScene.value = resolveQuestThreeRouteSceneOrder()
  } else {
    currentScene.value = 1
  }
  hasQuizStarted.value = false
  isQuizLauncherOpen.value = false
  closeResultModal()
}

function buildQuestThreeSubmission(sceneNumber, scenesReadCount, overrides = {}) {
  const safeSceneNumber = Math.min(QUEST_THREE_SCENES.length, Math.max(1, sceneNumber))
  const safeReadCount = Math.min(QUEST_THREE_SCENES.length, Math.max(0, scenesReadCount))

  return {
    currentScene: safeSceneNumber,
    scenesRead: safeReadCount,
    completedScenes: QUEST_THREE_SCENES.slice(0, safeReadCount).map((scene) => scene.title),
    lessonRead: safeReadCount >= QUEST_THREE_SCENES.length,
    finalHall: safeReadCount ? QUEST_THREE_SCENES[safeReadCount - 1]?.title || '' : '',
    ...overrides
  }
}

async function bootstrapQuest() {
  const requestId = ++bootstrapSequence
  isQuestLoading.value = true

  if (!quest.value) {
    if (requestId === bootstrapSequence) {
      isQuestLoading.value = false
    }
    return
  }

  try {
    if (!isQuestThree.value) {
      try {
        await ensureQuestContentLoaded()
      } catch (error) {
        errorMessage.value = error.message || 'Unable to load quest content from Google Sheets.'
      }
    }

    hydrateQuestState()
    scrollQuestTop('auto')
    void progressStore.startQuest(quest.value.id)
  } finally {
    if (requestId === bootstrapSequence) {
      isQuestLoading.value = false
    }
  }
}

function handleQuestSuccess(message) {
  hasLoadedSavedSubmission.value = false
  feedback.value = message
  errorMessage.value = ''

  const completionBanner = getQuestCompletionBanner(quest.value, nextQuest.value)

  if (completionBanner) {
    showBanner(completionBanner, nextQuest.value?.id === 'end-quest' ? 4200 : 3600)
  }

  showResultModal({
    variant: 'success',
    title: quest.value?.task?.mode === 'assessment'
      ? 'Final Check Complete'
      : 'Chapter Complete',
    message,
    primaryLabel: completionPrimaryLabel.value,
    secondaryLabel: 'Back to Dashboard'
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
        errorMessage.value = 'Finish Scene 3 before you clear this chapter.'
        return
      }

      progressStore.completeQuest(quest.value.id, { markedComplete: true })
      handleQuestSuccess(quest.value.completionText)
      return
    }

    if (!taskContent.value?.questions?.length) {
      errorMessage.value = taskUnavailableMessage.value || 'Quest content is unavailable.'
      return
    }

    const evaluation = evaluateQuestSubmission(quest.value, taskContent.value, submission.value)

    if (isAssessmentQuest.value) {
      if (evaluation.isValid === false) {
        progressStore.recordAttempt(quest.value.id, submission.value)
        errorMessage.value = evaluation.message
        showResultModal({
          variant: 'retry',
          title: 'Finish Every Question',
          message: evaluation.message,
          primaryLabel: 'Back to the Task',
          secondaryLabel: 'Stay on this page'
        })
        return
      }

      const answerPayload = {
        ...submission.value,
        gradingResult: evaluation.result,
        assessmentResult: evaluation.result
      }

      submission.value = answerPayload

      if (!evaluation.passed) {
        progressStore.recordAttempt(quest.value.id, answerPayload)
        errorMessage.value = evaluation.message
        showResultModal({
          variant: 'retry',
          title: 'Keep Going',
          message: evaluation.message,
          primaryLabel: 'Review My Work',
          secondaryLabel: 'Stay on this page'
        })
        return
      }

      progressStore.completeQuest(quest.value.id, answerPayload, {
        passed: true
      })
      handleQuestSuccess(evaluation.message)
      return
    }

    const answerPayload = {
      ...submission.value,
      gradingResult: evaluation.result
    }

    submission.value = answerPayload

    if (!evaluation.passed) {
      progressStore.recordAttempt(quest.value.id, answerPayload)
      errorMessage.value = evaluation.message
      showResultModal({
        variant: 'retry',
        title: 'Keep Going',
        message: evaluation.message,
        primaryLabel: 'Try This Question Again',
        secondaryLabel: 'Stay on this page'
      })
      return
    }

    progressStore.completeQuest(quest.value.id, answerPayload)
    handleQuestSuccess(evaluation.message)
  } finally {
    isSubmitting.value = false
  }
}

async function handleQuestThreeAdvance() {
  if (!quest.value || !isQuestThree.value || isSubmitting.value) {
    return
  }

  if (currentScene.value >= QUEST_THREE_SCENES.length) {
    return
  }

  const nextSceneNumber = currentScene.value + 1

  if (isCompleted.value) {
    await router.push({
      name: 'quest-scene',
      params: {
        questId: quest.value.id,
        sceneSlug: getQuestThreeSceneSlug(nextSceneNumber)
      }
    })
    return
  }

  isSubmitting.value = true

  try {
    const readCount = Math.max(questThreeReadCount.value, currentScene.value)
    const answerPayload = buildQuestThreeSubmission(nextSceneNumber, readCount, {
      lessonRead: false
    })

    submission.value = answerPayload
    void progressStore.saveQuestCheckpoint(quest.value.id, answerPayload)
    await router.push({
      name: 'quest-scene',
      params: {
        questId: quest.value.id,
        sceneSlug: getQuestThreeSceneSlug(nextSceneNumber)
      }
    })
  } finally {
    isSubmitting.value = false
  }
}

async function handleQuestThreeBack() {
  if (!quest.value || !isQuestThree.value || currentScene.value <= 1 || isSubmitting.value) {
    return
  }

  isSubmitting.value = true

  try {
    const previousSceneNumber = currentScene.value - 1
    const answerPayload = buildQuestThreeSubmission(previousSceneNumber, questThreeReadCount.value, {
      lessonRead: false
    })

    submission.value = answerPayload
    void progressStore.saveQuestCheckpoint(quest.value.id, answerPayload)
    await router.push({
      name: 'quest-scene',
      params: {
        questId: quest.value.id,
        sceneSlug: getQuestThreeSceneSlug(previousSceneNumber)
      }
    })
  } finally {
    isSubmitting.value = false
  }
}

async function handleQuestThreeFinish() {
  if (!quest.value || !isQuestThree.value || isSubmitting.value || isCompleted.value) {
    return
  }

  errorMessage.value = ''
  feedback.value = ''
  isSubmitting.value = true

  try {
    const answerPayload = buildQuestThreeSubmission(QUEST_THREE_SCENES.length, QUEST_THREE_SCENES.length, {
      lessonRead: true,
      lessonSummary: 'Completed the Royal Hall of Knowledge lesson.',
      finalHall: questThreeScene.value?.title || QUEST_THREE_SCENES[QUEST_THREE_SCENES.length - 1]?.title || ''
    })

    submission.value = answerPayload
    void progressStore.completeQuest(quest.value.id, answerPayload)
    handleQuestSuccess(quest.value.completionText)
  } finally {
    isSubmitting.value = false
  }
}

async function returnToDashboard() {
  if (isQuestThree.value && currentScene.value >= QUEST_THREE_SCENES.length && !isCompleted.value) {
    const answerPayload = buildQuestThreeSubmission(QUEST_THREE_SCENES.length, QUEST_THREE_SCENES.length, {
      lessonRead: true,
      lessonSummary: 'Completed the Royal Hall of Knowledge lesson.',
      finalHall: questThreeScene.value?.title || QUEST_THREE_SCENES[QUEST_THREE_SCENES.length - 1]?.title || ''
    })

    submission.value = answerPayload
    await progressStore.completeQuest(quest.value.id, answerPayload)
    await progressStore.syncProgress(null, {
      questIds: [quest.value.id]
    })
  }

  router.push({ name: 'dashboard' })
}

function openQuizLauncher() {
  if (!isQuizQuest.value || !taskContent.value?.questions?.length) {
    return
  }

  isQuizLauncherOpen.value = true
}

function closeQuizLauncher() {
  isQuizLauncherOpen.value = false
}

async function beginQuiz() {
  if (!taskContent.value?.questions?.length) {
    return
  }

  hasQuizStarted.value = true
  isQuizLauncherOpen.value = false
  await nextTick()
  taskContentRef.value?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  })
}

function handleQuestThreeContinue() {
  if (isCompleted.value && nextQuest.value) {
    moveForward()
    return
  }

  returnToDashboard()
}

function handleResultSecondary() {
  if (resultModal.variant !== 'retry') {
    returnToDashboard()
    return
  }

  closeResultModal()
}

async function moveForward() {
  closeResultModal()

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
    narrationPanelOpen.value = false
    await bootstrapQuest()
  }
)

watch(
  () => route.params.sceneSlug,
  () => {
    if (!isQuestThree.value) {
      return
    }

    currentScene.value = resolveQuestThreeRouteSceneOrder()
    errorMessage.value = ''
    scrollQuestTop('auto')
  }
)
</script>

<template>
  <section
    v-if="quest"
    ref="questPageRef"
    class="quest-page"
    :class="[
      `quest-page--${quest.id}`,
      { 'quest-page--with-read-fab': !isQuestLoading && !isQuestThree }
    ]"
  >
    <template v-if="isQuestLoading">
      <Teleport to="body">
        <Transition name="quest-loading-modal">
          <section class="quest-loading-modal" aria-live="polite">
            <div class="quest-loading-modal__scrim"></div>
            <div class="page-card section-card quest-loading animate-fade-up" style="--delay: 0.02s">
              <div class="quest-loading__shell">
                <span class="quest-loading__eyebrow">Opening Quest</span>
                <h1 class="heading-lg quest-loading__title">{{ questLoadingTitle }}</h1>
                <div class="quest-loading__dots" aria-label="Loading">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          </section>
        </Transition>
      </Teleport>
    </template>

    <template v-else>
      <QuestThreeLesson
        v-if="isQuestThree"
        :quest="quest"
        :scene="questThreeScene"
        :scenes="QUEST_THREE_SCENES"
        :current-scene="currentScene"
        :total-scenes="QUEST_THREE_SCENES.length"
        :read-scenes-count="questThreeReadCount"
        :attempts="questRecord?.attempts || 0"
        :status="questStatus"
        :progress-value="progressValue"
        :is-completed="isCompleted"
        :is-submitting="isSubmitting"
        :next-quest-label="nextQuest?.title || ''"
        @back="handleQuestThreeBack"
        @advance="handleQuestThreeAdvance"
        @finish="handleQuestThreeFinish"
        @dashboard="returnToDashboard"
        @continue="handleQuestThreeContinue"
      />

      <QuestLayout
        v-else
        :quest="quest"
        :progress-value="progressValue"
      >
        <template #story>
          <div class="quest-story stack-md">
            <div v-if="questCast.length" class="quest-story__cast">
              <article v-for="member in questCast" :key="member.speaker" class="quest-story__cast-card">
                <img class="quest-story__cast-image" :src="member.avatarSrc" :alt="member.speaker" />
                <div class="quest-story__cast-copy">
                  <strong>{{ member.speaker }}</strong>
                  <span>{{ member.role }}</span>
                </div>
              </article>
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
          <div ref="taskContentRef" class="stack-md">
            <QuestCalculator v-if="showQuestCalculator" />

            <SummaryCard
              v-if="quest.task.mode === 'discussion'"
              title="Chapter ending"
              description="This chapter ends after you finish the last story step."
              tone="secondary"
            >
              <div class="discussion-placeholder">
                Finish the story scene to clear this chapter.
              </div>
            </SummaryCard>

            <QuestQuizLauncher
              v-else-if="showQuizLauncher"
              :open="isQuizLauncherOpen"
              :quest-label="quest.title"
              :subtitle="quizLauncherSubtitle"
              :question-count="quizQuestionCount"
              :format-label="quizFormatLabel"
              :reminder="quizLauncherReminder"
              :has-saved-progress="hasSavedQuizProgress"
              @open="openQuizLauncher"
              @close="closeQuizLauncher"
              @start="beginQuiz"
            />

            <div v-else-if="showQuizAssessment" class="stack-md quest-page__quiz-block">
              <p v-if="isCompleted && isQuizQuest" class="quest-review-note">You already answered the quiz</p>
              <QuestAssessmentPanel
                v-model="submission"
                :task="taskContent"
                :result="isCompleted && isQuizQuest ? null : currentResult"
                :disabled="isSubmitting || (isCompleted && isQuizQuest)"
                :review-mode="isCompleted && isQuizQuest"
                :submit-label="submitLabel"
                @submit="handleSubmit"
              />
            </div>

            <SummaryCard
              v-else
              title="Task not ready"
              :description="taskUnavailableMessage"
              tone="accent"
            >
              <p class="text-soft">
                This chapter task could not load right now. Reload the page after the sheet is ready.
              </p>
            </SummaryCard>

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

            <div class="pill-row">
              <RouterLink class="button button-ghost" :to="{ name: 'dashboard' }">
                Back to Quest Map
              </RouterLink>

              <button
                v-if="isCompleted && nextQuest?.id === 'end-quest'"
                class="button button-accent"
                type="button"
                @click="moveForward"
              >
                Open End Quest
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

      <QuestFloatingNarration
        v-if="!isQuestThree"
        v-model:panel-open="narrationPanelOpen"
        :content-ref="questPageRef"
        :page-title="quest.title"
      />
    </template>

    <template v-if="!isQuestLoading">
      <QuestCompleteBanner
        :open="activeBanner.open"
        :eyebrow="activeBanner.eyebrow"
        :title="activeBanner.title"
        :message="activeBanner.message"
        :tone="activeBanner.tone"
        @close="closeBanner"
      />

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
    </template>

  </section>
</template>

<style scoped>
.quest-page {
  position: relative;
  isolation: isolate;
  padding: 0.35rem;
  border-radius: calc(var(--radius-xl) + 8px);
  --quest-page-glow-a: rgba(242, 211, 136, 0.22);
  --quest-page-glow-b: rgba(167, 210, 203, 0.2);
  --quest-hero-glow-a: rgba(242, 211, 136, 0.22);
  --quest-hero-glow-b: rgba(167, 210, 203, 0.18);
  --quest-hero-top: rgba(255, 255, 255, 0.92);
  --quest-hero-bottom: rgba(247, 251, 250, 0.86);
  --quest-hero-base: rgba(255, 255, 255, 0.72);
  --quest-hero-bubble: rgba(242, 211, 136, 0.18);
  --quest-chip-bg: rgba(255, 255, 255, 0.72);
  --quest-chip-border: rgba(135, 76, 98, 0.1);
  --quest-art-glow: rgba(242, 211, 136, 0.14);
  --quest-art-top: rgba(255, 255, 255, 0.94);
  --quest-art-bottom: rgba(247, 251, 250, 0.76);
  --quest-art-base: rgba(255, 255, 255, 0.56);
  --quest-art-border: rgba(135, 76, 98, 0.08);
  --quest-panel-top: rgba(255, 255, 255, 0.74);
  --quest-panel-bottom: rgba(247, 251, 250, 0.6);
  --quest-panel-base: rgba(255, 255, 255, 0.5);
  --quest-panel-line-start: rgba(167, 210, 203, 0.18);
  --quest-panel-line-mid: rgba(135, 76, 98, 0.32);
  --quest-panel-line-end: rgba(242, 211, 136, 0.2);
  --quest-panel-orb: rgba(255, 255, 255, 0.34);
  --quest-task-glow: rgba(242, 211, 136, 0.16);
  --quest-task-top: rgba(247, 251, 250, 0.92);
  --quest-task-bottom: rgba(255, 255, 255, 0.78);
  --quest-task-base: rgba(247, 251, 250, 0.82);
  --quest-flow-marker: var(--color-primary);
  --page-card-border: rgba(135, 76, 98, 0.1);
  --page-card-bg-top: rgba(255, 255, 255, 0.66);
  --page-card-bg-bottom: rgba(247, 251, 250, 0.46);
  --page-card-bg-base: rgba(255, 255, 255, 0.32);
  --summary-card-border: rgba(255, 255, 255, 0.46);
  --summary-card-start: rgba(255, 255, 255, 0.58);
  --summary-card-end: rgba(247, 251, 250, 0.42);
  --summary-card-base: rgba(255, 255, 255, 0.18);
  --summary-card-secondary-start: rgba(208, 236, 231, 0.54);
  --summary-card-secondary-end: rgba(167, 210, 203, 0.24);
  --summary-card-secondary-base: rgba(255, 255, 255, 0.18);
  --summary-card-accent-start: rgba(255, 246, 219, 0.56);
  --summary-card-accent-end: rgba(242, 211, 136, 0.24);
  --summary-card-accent-base: rgba(255, 255, 255, 0.18);
  --dialogue-card-border: rgba(255, 255, 255, 0.44);
  --dialogue-card-top: rgba(255, 255, 255, 0.58);
  --dialogue-card-bottom: rgba(247, 251, 250, 0.42);
  --dialogue-card-base: rgba(255, 255, 255, 0.16);
  --dialogue-glow: rgba(242, 211, 136, 0.2);
  --tutorial-card-border: rgba(255, 255, 255, 0.42);
  --tutorial-card-glow: rgba(167, 210, 203, 0.2);
  --tutorial-card-top: rgba(255, 255, 255, 0.58);
  --tutorial-card-bottom: rgba(247, 251, 250, 0.38);
  --tutorial-card-base: rgba(255, 255, 255, 0.14);
  --assessment-card-border: rgba(135, 76, 98, 0.1);
  --assessment-intro-glow: rgba(242, 211, 136, 0.22);
  --assessment-intro-bg: rgba(255, 255, 255, 0.78);
  --assessment-card-top: rgba(255, 255, 255, 0.84);
  --assessment-card-bottom: rgba(247, 251, 250, 0.72);
  --assessment-card-base: rgba(255, 255, 255, 0.56);
}

.quest-page::before,
.quest-page::after {
  content: '';
  position: absolute;
  inset: auto;
  border-radius: 50%;
  pointer-events: none;
  z-index: 0;
}

.quest-page::before {
  top: 0;
  left: -0.8rem;
  width: min(24vw, 240px);
  height: min(24vw, 240px);
  background: radial-gradient(circle, var(--quest-page-glow-a), transparent 72%);
  filter: blur(12px);
}

.quest-page::after {
  right: -0.4rem;
  top: 34%;
  width: min(20vw, 220px);
  height: min(20vw, 220px);
  background: radial-gradient(circle, var(--quest-page-glow-b), transparent 72%);
  filter: blur(14px);
}

.quest-page > * {
  position: relative;
  z-index: 1;
}

.quest-page--quest-1 {
  --quest-page-glow-a: rgba(255, 223, 179, 0.34);
  --quest-page-glow-b: rgba(255, 236, 216, 0.3);
  --quest-hero-glow-a: rgba(242, 211, 136, 0.3);
  --quest-hero-glow-b: rgba(255, 229, 204, 0.26);
  --quest-hero-top: rgba(255, 251, 244, 0.94);
  --quest-hero-bottom: rgba(250, 242, 231, 0.88);
  --quest-hero-bubble: rgba(255, 217, 166, 0.24);
  --quest-art-glow: rgba(255, 224, 185, 0.2);
  --quest-panel-top: rgba(255, 252, 246, 0.78);
  --quest-panel-bottom: rgba(250, 244, 234, 0.62);
  --quest-task-glow: rgba(255, 218, 164, 0.18);
  --summary-card-start: rgba(255, 252, 247, 0.62);
  --summary-card-end: rgba(250, 244, 235, 0.44);
}

.quest-page--quest-2 {
  --quest-page-glow-a: rgba(167, 210, 203, 0.34);
  --quest-page-glow-b: rgba(242, 211, 136, 0.28);
  --quest-hero-glow-a: rgba(167, 210, 203, 0.28);
  --quest-hero-glow-b: rgba(242, 211, 136, 0.22);
  --quest-hero-top: rgba(245, 252, 250, 0.94);
  --quest-hero-bottom: rgba(236, 247, 243, 0.88);
  --quest-hero-bubble: rgba(167, 210, 203, 0.24);
  --quest-art-glow: rgba(242, 211, 136, 0.18);
  --quest-panel-top: rgba(246, 252, 251, 0.8);
  --quest-panel-bottom: rgba(234, 246, 242, 0.64);
  --quest-task-glow: rgba(242, 211, 136, 0.18);
  --summary-card-secondary-start: rgba(221, 244, 239, 0.62);
  --summary-card-secondary-end: rgba(177, 219, 212, 0.28);
}

.quest-page--quest-3 {
  --quest-page-glow-a: rgba(242, 211, 136, 0.3);
  --quest-page-glow-b: rgba(167, 210, 203, 0.26);
}

.quest-page--quest-4 {
  --quest-page-glow-a: rgba(167, 210, 203, 0.32);
  --quest-page-glow-b: rgba(135, 76, 98, 0.16);
  --quest-hero-glow-a: rgba(167, 210, 203, 0.28);
  --quest-hero-glow-b: rgba(222, 202, 216, 0.24);
  --quest-hero-top: rgba(245, 252, 250, 0.94);
  --quest-hero-bottom: rgba(239, 246, 244, 0.88);
  --quest-hero-bubble: rgba(167, 210, 203, 0.24);
  --quest-panel-top: rgba(247, 252, 250, 0.8);
  --quest-panel-bottom: rgba(238, 246, 244, 0.64);
  --quest-panel-orb: rgba(204, 228, 222, 0.38);
  --quest-task-glow: rgba(167, 210, 203, 0.18);
}

.quest-page--quest-5 {
  --quest-page-glow-a: rgba(242, 211, 136, 0.3);
  --quest-page-glow-b: rgba(194, 231, 224, 0.28);
  --quest-hero-glow-a: rgba(242, 211, 136, 0.24);
  --quest-hero-glow-b: rgba(194, 231, 224, 0.22);
  --quest-hero-top: rgba(252, 251, 245, 0.94);
  --quest-hero-bottom: rgba(242, 248, 246, 0.88);
  --quest-art-glow: rgba(194, 231, 224, 0.18);
  --quest-panel-top: rgba(252, 251, 246, 0.8);
  --quest-panel-bottom: rgba(242, 248, 246, 0.64);
  --quest-task-glow: rgba(242, 211, 136, 0.16);
  --summary-card-accent-start: rgba(255, 249, 230, 0.62);
  --summary-card-accent-end: rgba(242, 211, 136, 0.28);
}

.quest-page--quest-6 {
  --quest-page-glow-a: rgba(135, 76, 98, 0.2);
  --quest-page-glow-b: rgba(242, 211, 136, 0.3);
  --quest-hero-glow-a: rgba(135, 76, 98, 0.18);
  --quest-hero-glow-b: rgba(242, 211, 136, 0.24);
  --quest-hero-top: rgba(252, 248, 250, 0.94);
  --quest-hero-bottom: rgba(245, 239, 244, 0.88);
  --quest-hero-bubble: rgba(242, 211, 136, 0.22);
  --quest-art-glow: rgba(242, 211, 136, 0.18);
  --quest-panel-top: rgba(252, 248, 250, 0.8);
  --quest-panel-bottom: rgba(244, 239, 244, 0.64);
  --quest-panel-line-mid: rgba(135, 76, 98, 0.38);
  --quest-task-glow: rgba(242, 211, 136, 0.2);
  --dialogue-glow: rgba(242, 211, 136, 0.22);
}

.quest-loading {
  min-height: min(18.5rem, 42vh);
  width: min(600px, calc(100% - 2rem));
  display: grid;
  place-items: center;
  overflow: hidden;
  background:
    radial-gradient(circle at top right, var(--quest-task-glow, rgba(242, 211, 136, 0.16)), transparent 24%),
    radial-gradient(circle at bottom left, var(--quest-page-glow-b, rgba(167, 210, 203, 0.22)), transparent 28%),
    linear-gradient(
      180deg,
      var(--quest-hero-top, rgba(255, 255, 255, 0.94)),
      var(--quest-hero-bottom, rgba(247, 251, 250, 0.88))
    ),
    var(--quest-hero-base, rgba(255, 255, 255, 0.74));
}

.quest-loading-modal {
  position: fixed;
  inset: 0;
  z-index: 75;
  display: grid;
  place-items: center;
  padding: 1rem;
}

.quest-loading-modal__scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at center, rgba(242, 211, 136, 0.12), transparent 28%),
    rgba(20, 17, 20, 0.32);
  backdrop-filter: blur(8px);
}

.quest-loading-modal > .quest-loading {
  position: relative;
  z-index: 1;
}

.quest-loading-modal-enter-active,
.quest-loading-modal-leave-active {
  transition: opacity 220ms ease;
}

.quest-loading-modal-enter-from,
.quest-loading-modal-leave-to {
  opacity: 0;
}

.quest-loading__shell {
  display: grid;
  justify-items: center;
  gap: 0.95rem;
  text-align: center;
}

.quest-loading__eyebrow {
  display: inline-flex;
  align-items: center;
  min-height: 2.25rem;
  padding: 0.42rem 0.95rem;
  border-radius: 999px;
  border: 1px solid var(--quest-chip-border, rgba(135, 76, 98, 0.1));
  background: var(--quest-chip-bg, rgba(255, 255, 255, 0.72));
  color: var(--color-primary);
  font-size: 0.82rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-loading__title {
  max-width: 16ch;
  margin: 0;
  text-wrap: balance;
  line-height: 1.05;
}

.quest-loading__dots {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
}

.quest-loading__dots span {
  width: 0.84rem;
  height: 0.84rem;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(242, 211, 136, 0.95), rgba(167, 210, 203, 0.92));
  box-shadow: 0 10px 18px rgba(89, 122, 116, 0.14);
  animation: quest-loading-bounce 0.9s ease-in-out infinite;
}

.quest-loading__dots span:nth-child(2) {
  animation-delay: 0.14s;
}

.quest-loading__dots span:nth-child(3) {
  animation-delay: 0.28s;
}

.quest-data-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}

.quest-story__cast {
  display: grid;
  gap: 0.85rem;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
}

.quest-story__cast-card {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.9rem 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--page-card-border, rgba(135, 76, 98, 0.1));
  background:
    linear-gradient(
      180deg,
      var(--summary-card-secondary-start, rgba(255, 255, 255, 0.76)),
      var(--summary-card-secondary-end, rgba(247, 251, 250, 0.46))
    ),
    var(--summary-card-secondary-base, rgba(255, 255, 255, 0.24));
}

.quest-story__cast-image {
  width: 64px;
  height: 64px;
  object-fit: contain;
  flex: 0 0 auto;
}

.quest-story__cast-copy {
  display: grid;
  gap: 0.25rem;
}

.quest-story__cast-copy strong {
  color: var(--color-primary);
  font-size: 1.02rem;
  line-height: 1.1;
}

.quest-story__cast-copy span {
  color: var(--color-text-soft);
  font-size: 0.86rem;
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

.quest-list--compact {
  gap: 0.45rem;
}

.quest-review-note {
  margin: 0;
  text-align: center;
  font-family: var(--font-heading);
  font-size: clamp(1.02rem, 2.1vw, 1.2rem);
  color: var(--color-primary);
}

.quest-page__quiz-block {
  width: 100%;
}

.quest-page--with-read-fab {
  /* Reserve space so bottom actions / quiz rows stay above the fixed Read FAB */
  padding-bottom: max(5.75rem, calc(env(safe-area-inset-bottom) + 4.25rem));
}

@media (min-width: 640px) {
  .quest-page--with-read-fab .pill-row {
    padding-inline-end: min(5.25rem, 18vw);
  }
}

.discussion-placeholder {
  min-height: 140px;
  padding: 1rem;
  border-radius: var(--radius-lg);
  border: 1px dashed color-mix(in srgb, var(--page-card-border, rgba(135, 76, 98, 0.24)) 85%, transparent);
  background:
    linear-gradient(
      180deg,
      var(--summary-card-start, rgba(255, 255, 255, 0.58)),
      var(--summary-card-end, rgba(247, 251, 250, 0.38))
    ),
    var(--summary-card-base, rgba(255, 255, 255, 0.18));
  color: var(--color-text-soft);
}

@keyframes quest-loading-bounce {
  0%,
  80%,
  100% {
    transform: translateY(0);
    opacity: 0.64;
  }

  40% {
    transform: translateY(-8px);
    opacity: 1;
  }
}

@media (max-width: 760px) {
}
</style>
