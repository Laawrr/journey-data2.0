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
import QuestSolutionPanel from '@/components/quest/QuestSolutionPanel.vue'
import QuestTutorialPanel from '@/components/quest/QuestTutorialPanel.vue'
import SummaryCard from '@/components/SummaryCard.vue'
import BadgePopup from '@/components/quest-feedback/BadgePopup.vue'
import CelebrationBurst from '@/components/quest-feedback/CelebrationBurst.vue'
import QuestCompleteBanner from '@/components/quest-feedback/QuestCompleteBanner.vue'
import QuestResultModal from '@/components/quest-feedback/QuestResultModal.vue'
import QuestTransitionOverlay from '@/components/quest-feedback/QuestTransitionOverlay.vue'
import { useQuestFeedback } from '@/composables/useQuestFeedback'
import { getDialoguePresentation, getQuestCast } from '@/data/questDialogueCast'
import { getQuestSolution, getQuestTutorial } from '@/data/questSupport'
import {
  QUEST_THREE_SCENES,
  getQuestThreeCurrentSceneOrder,
  getQuestThreeReadCount,
  getQuestThreeSceneByOrder,
  getQuestThreeSceneBySlug,
  getQuestThreeSceneSlug
} from '@/data/questThreeLesson'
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
import {
  buildQuestSolutionFromContent,
  ensureQuestContentLoaded,
  getQuestContentDefinition,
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
const hasQuizStarted = ref(false)
const isQuizLauncherOpen = ref(false)
const hasLoadedSavedSubmission = ref(false)
const questPageRef = ref(null)
const taskContentRef = ref(null)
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

  if (contentLoading.value) {
    return 'Loading quest content from Google Sheets.'
  }

  if (contentError.value) {
    return contentError.value
  }

  if (!taskContent.value?.questions?.length) {
    return 'This quest has no question content configured in Google Sheets yet.'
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
const questTutorial = computed(() => getQuestTutorial(quest.value?.id))
const questSolution = computed(() =>
  isQuestThree.value ? getQuestSolution(quest.value?.id) : buildQuestSolutionFromContent(quest.value?.id)
)
const savedSubmissionSummary = computed(() => {
  if (!quest.value || !hasLoadedSavedSubmission.value || !isCompleted.value) {
    return []
  }

  return getQuestSubmissionSummary(quest.value, questRecord.value?.answer, taskContent.value)
})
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
const quizQuestionCount = computed(() => taskContent.value?.questions?.length || 0)
const quizFormatLabel = computed(() => {
  if (!taskContent.value?.questions?.length) {
    return 'Guided responses'
  }

  const renderTypes = new Set(taskContent.value.questions.map((question) => question.renderType))
  const hasChoice = renderTypes.has('radio')
  const hasShort = renderTypes.has('text')
  const hasLong = renderTypes.has('textarea')
  const hasMath = taskContent.value.questions.some((question) => question.isMathEnabled)

  if (hasChoice && hasMath) {
    return 'Choice, written, and math responses'
  }

  if (hasChoice && hasLong) {
    return 'Choice and written responses'
  }

  if (hasChoice && hasShort) {
    return 'Choice and short responses'
  }

  if (hasLong) {
    return 'Written responses'
  }

  if (hasMath) {
    return 'Math and short responses'
  }

  if (hasShort) {
    return 'Short responses'
  }

  return 'Dynamic responses'
})
const quizLauncherSubtitle = computed(() =>
  isAssessmentQuest.value
    ? 'The assessment content is loaded from Google Sheets before you begin.'
    : 'Review the challenge, then enter the Google Sheets-backed activity when you are ready.'
)
const quizLauncherReminder = computed(() =>
  isAssessmentQuest.value
    ? 'Answer every required item before submitting. Scoring and explanations come from the current sheet data.'
    : 'Use the story, dialogue, and data cards above while answering each prompt.'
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
  () => isQuizQuest.value && !hasQuizStarted.value && taskContent.value?.questions?.length
)

function wait(delay) {
  return new Promise((resolve) => window.setTimeout(resolve, delay))
}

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
  if (!quest.value) {
    return
  }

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
  showTransitionScene(getQuestEntryScene(quest.value))
}

function handleQuestSuccess(message) {
  hasLoadedSavedSubmission.value = false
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
    title: quest.value?.task?.mode === 'assessment'
      ? 'Assessment Submitted'
      : nextQuest.value?.id === 'end-quest'
        ? 'Quest Cleared!'
        : 'Correct Answer!',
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
          title: 'Incomplete Assessment',
          message: evaluation.message,
          primaryLabel: 'Continue Answering',
          secondaryLabel: 'Review the Task'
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
          title: 'Assessment Not Yet Passed',
          message: evaluation.message,
          primaryLabel: 'Review Answers',
          secondaryLabel: 'Stay on this page'
        })
        return
      }

      await progressStore.completeQuest(quest.value.id, answerPayload, {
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
        title: 'Not Quite Yet',
        message: evaluation.message,
        primaryLabel: 'Try Again',
        secondaryLabel: 'Review the Task'
      })
      return
    }

    await progressStore.completeQuest(quest.value.id, answerPayload)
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

function returnToDashboard() {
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
  <section v-if="quest" ref="questPageRef">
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
      :tutorial="questTutorial"
      :solution="questSolution"
      @back="handleQuestThreeBack"
      @advance="handleQuestThreeAdvance"
      @finish="handleQuestThreeFinish"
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
          <QuestTutorialPanel :tutorial="questTutorial" />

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
        <div ref="taskContentRef" class="stack-md">
          <QuestCalculator v-if="showQuestCalculator" />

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

          <QuestAssessmentPanel
            v-else-if="taskContent?.questions?.length"
            v-model="submission"
            :task="taskContent"
            :result="currentResult"
            :disabled="isSubmitting || isCompleted"
            :submit-label="submitLabel"
            @submit="handleSubmit"
          />

          <SummaryCard
            v-else
            title="Quest Content Unavailable"
            :description="taskUnavailableMessage"
            tone="accent"
          >
            <p class="text-soft">
              This activity only renders content fetched from Google Sheets. Add the quest rows to
              the sheet or restore the connection, then reload this page.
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

          <SummaryCard
            v-if="savedSubmissionSummary.length"
            eyebrow="Progress record"
            title="Saved submission"
            description="Your latest completed response is loaded from your Google Sheets progress record."
            tone="accent"
          >
            <div class="quest-review-card__summary">
              <ul class="quest-list quest-list--compact">
                <li v-for="item in savedSubmissionSummary" :key="item">
                  {{ item }}
                </li>
              </ul>
            </div>
          </SummaryCard>

          <SummaryCard
            v-if="isCompleted && questSolution"
            eyebrow="Review guide"
            title="Correct answers and solution guide"
            description="Use this review block to compare your completed work with the intended reasoning."
            tone="accent"
          >
            <div class="quest-review-card__solution">
              <QuestSolutionPanel :solution="questSolution" />
            </div>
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

    <QuestFloatingNarration v-if="!isQuestThree" :content-ref="questPageRef" :page-title="quest.title" />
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

.quest-list--compact {
  gap: 0.45rem;
}

.quest-review-card__summary,
.quest-review-card__solution {
  display: grid;
  gap: 0.8rem;
  min-width: 0;
  padding: 1rem;
  border-radius: calc(var(--radius-lg) - 8px);
  border: 1px solid rgba(135, 76, 98, 0.12);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.78), rgba(255, 249, 236, 0.58)),
    rgba(255, 255, 255, 0.54);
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
