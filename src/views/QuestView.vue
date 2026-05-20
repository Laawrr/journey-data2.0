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
  buildQuestAnswerKeyResult,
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
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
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
const isTeacherPreview = computed(() => authStore.canBypassModuleLocks)
const previewRoleLabel = computed(() => authStore.previewRoleLabel || 'Teacher')
const isCompleted = computed(() => Boolean(!isTeacherPreview.value && questRecord.value?.completed))
const progressValue = computed(() => {
  if (!quest.value) {
    return 0
  }

  return isTeacherPreview.value ? 100 : progressStore.getQuestProgressValue(quest.value.id)
})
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
        'This chapter is not downloaded yet. Reconnect and open Install App on the dashboard to prepare offline use first.'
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
    (isTeacherPreview.value && taskContent.value?.questions?.length
      ? buildQuestAnswerKeyResult(quest.value, taskContent.value)
      : null) ||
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
  () =>
    !isTeacherPreview.value &&
    isQuizQuest.value &&
    !isCompleted.value &&
    !hasQuizStarted.value &&
    taskContent.value?.questions?.length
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
  hasLoadedSavedSubmission.value = Boolean(
    !isTeacherPreview.value && questRecord.value.completed && hasSavedResponse(questRecord.value.answer)
  )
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
    if (!isTeacherPreview.value) {
      void progressStore.startQuest(quest.value.id)
    }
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

  if (isTeacherPreview.value) {
    errorMessage.value = ''
    feedback.value = `${previewRoleLabel.value} Preview Mode keeps progress read-only.`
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

  if (isTeacherPreview.value || isCompleted.value) {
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

    if (isTeacherPreview.value) {
      await router.push({
        name: 'quest-scene',
        params: {
          questId: quest.value.id,
          sceneSlug: getQuestThreeSceneSlug(previousSceneNumber)
        }
      })
      return
    }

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

  if (isTeacherPreview.value) {
    await router.push({ name: 'dashboard' })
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
  if (
    !isTeacherPreview.value &&
    isQuestThree.value &&
    currentScene.value >= QUEST_THREE_SCENES.length &&
    !isCompleted.value
  ) {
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
  if (isTeacherPreview.value) {
    returnToDashboard()
    return
  }

  if (isCompleted.value && nextQuest.value) {
    moveForward()
    return
  }

  returnToDashboard()
}

function returnToAdminDashboard() {
  router.push({ name: 'admin-dashboard' })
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
      <div v-if="isTeacherPreview" class="preview-toolbar">
        <div class="teacher-preview-banner" role="status">
          {{ previewRoleLabel }} Preview Mode - all module content is unlocked and progress is read-only.
        </div>
        <button class="button button-secondary preview-toolbar__button" type="button" @click="returnToAdminDashboard">
          <span aria-hidden="true">←</span>
          Back to Admin Dashboard
        </button>
      </div>

      <QuestThreeLesson
        v-if="isQuestThree"
        :quest="quest"
        :scene="questThreeScene"
        :scenes="QUEST_THREE_SCENES"
        :current-scene="currentScene"
        :total-scenes="QUEST_THREE_SCENES.length"
        :read-scenes-count="isTeacherPreview ? QUEST_THREE_SCENES.length : questThreeReadCount"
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
          <div v-if="quest.id === 'quest-2' && quest.introScorecard" class="quest2-story stack-md">
            <header class="quest2-story__header">
              <h2 v-if="quest.storyLead" class="heading-md quest2-story__title">{{ quest.storyLead }}</h2>
              <p v-if="quest.storyNote || quest.storyHint" class="quest2-story__scenario text-soft">
                {{ quest.storyNote || quest.storyHint }}
              </p>
              <p
                v-for="(line, idx) in quest.introLeadLines || []"
                :key="`intro-${idx}`"
                class="quest2-story__scenario quest2-story__intro-lead text-soft"
              >
                {{ line }}
              </p>
            </header>

            <div class="quest2-story__body">
              <img
                class="quest2-story__char quest2-story__char--a"
                src="/story-assets/team_a.png"
                alt="Team Ginebra"
                loading="lazy"
                decoding="async"
              />
              <div class="quest2-story__data-block quest2-story__data-block--pair-a">
                <span class="quest2-story__data-label">{{ quest.introScorecard.rows[0].label }}</span>
                <p class="quest2-story__data-values">{{ quest.introScorecard.rows[0].scores }}</p>
              </div>
              <div class="quest2-story__ring-wrap">
                <img
                  class="quest2-story__ring"
                  src="/story-assets/ring.png"
                  alt="Basketball Ring"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <img
                class="quest2-story__char quest2-story__char--b"
                src="/story-assets/team_b.png"
                alt="Team TNT"
                loading="lazy"
                decoding="async"
              />
              <div class="quest2-story__data-block quest2-story__data-block--pair-b">
                <span class="quest2-story__data-label">{{ quest.introScorecard.rows[1].label }}</span>
                <p class="quest2-story__data-values">{{ quest.introScorecard.rows[1].scores }}</p>
              </div>
              <p class="quest2-story__hint">{{ quest.introScorecard.hint }}</p>
            </div>

            <div class="quest2-story__dialogues">
              <DialogueBox
                v-for="item in dialogueScenes"
                :key="`${item.speaker}-${item.text}`"
                :speaker="item.speaker"
                :text="item.text"
                :avatar-src="item.avatarSrc"
                :role="item.role"
                :tone="item.tone"
                :align="item.align"
                :dataset-line="item.datasetLine"
              />
            </div>
          </div>

          <div v-else class="quest-story stack-md">
            <div
              v-if="
                questCast.length &&
                quest.id !== 'quest-1' &&
                quest.id !== 'quest-5' &&
                quest.id !== 'quest-6'
              "
              class="quest-story__cast"
            >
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
                :dataset-line="item.datasetLine"
              />
            </div>
          </div>
        </template>

        <template #data>
          <div v-if="quest.id === 'quest-4'" class="quest-4-instructions">
            <div class="quest-4-instructions__grid">
              <div class="quest-4-instructions__intro">
                <h2 class="quest-4-instructions__title">{{ quest.dataTitle }}</h2>
                <p class="quest-4-instructions__lead">{{ quest.dataHint }}</p>
              </div>
              <div class="quest-4-instructions__records">
                <template v-for="card in quest.dataCards" :key="card.title">
                  <h3 class="quest-4-instructions__records-heading">{{ card.title }}</h3>
                  <div class="quest-4-records">
                    <article
                      v-for="row in card.recordRows || []"
                      :key="row.label"
                      class="quest-4-records__block"
                    >
                      <span class="quest-4-records__label">{{ row.label }}</span>
                      <span class="quest-4-records__values">{{ row.values }}</span>
                    </article>
                  </div>
                </template>
              </div>
            </div>
          </div>
          <div v-else-if="quest.id === 'quest-6'" class="quest-5-data">
            <header class="quest-5-data__header">
              <h2 class="quest-5-data__title">{{ quest.dataTitle }}</h2>
              <p v-if="quest.dataHint" class="quest-5-data__hint">{{ quest.dataHint }}</p>
            </header>
            <div class="quest-5-data__body">
              <article
                v-for="card in quest.dataCards"
                :key="card.title"
                class="quest-5-weather-card"
              >
                <h3 class="quest-5-weather-card__heading">{{ card.title }}</h3>
                <div v-if="card.weatherRecord" class="quest-5-weather-card__metric">
                  <span class="quest-5-weather-card__label">{{ card.weatherRecord.label }}</span>
                  <p class="quest-5-weather-card__values">{{ card.weatherRecord.values }}</p>
                </div>
              </article>
            </div>
          </div>
          <div v-else class="quest-data-grid">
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
              <p v-if="isTeacherPreview" class="quest-review-note">
                {{ previewRoleLabel }} answer key preview
              </p>
              <p v-else-if="isCompleted && isQuizQuest" class="quest-review-note">You already answered the quiz</p>
              <QuestAssessmentPanel
                v-model="submission"
                :task="taskContent"
                :result="isCompleted && isQuizQuest && !isTeacherPreview ? null : currentResult"
                :disabled="isTeacherPreview || isSubmitting || (isCompleted && isQuizQuest)"
                :review-mode="isCompleted && isQuizQuest"
                :answer-key-mode="isTeacherPreview"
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
  /* Decorative top-left rounded-block ornament (glow behind transparent cards).
     Disabled to keep quest sections/cards cleaner without affecting layout. */
  opacity: 0;
  background: none;
  filter: none;
  width: 0;
  height: 0;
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

.preview-toolbar {
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 0.75rem;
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

/* Quest 4 — Instructions panel: two-column intro + class records (inherits --qacc from QuestLayout) */
.quest-page--quest-4 .quest-4-instructions__grid {
  display: grid;
  gap: clamp(1.35rem, 4vw, 2.25rem);
  grid-template-columns: 1fr;
  align-items: start;
}

@media (min-width: 720px) {
  .quest-page--quest-4 .quest-4-instructions__grid {
    grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
    column-gap: clamp(1.75rem, 5vw, 3rem);
  }
}

.quest-page--quest-4 .quest-4-instructions__title {
  margin: 0 0 0.65rem;
  font-size: clamp(1.25rem, 2.4vw, 1.5rem);
  font-weight: 800;
  color: var(--color-primary);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.quest-page--quest-4 .quest-4-instructions__lead {
  margin: 0;
  color: var(--color-text);
  opacity: 0.88;
  line-height: 1.65;
  font-size: clamp(0.95rem, 1.45vw, 1.05rem);
}

.quest-page--quest-4 .quest-4-instructions__records-heading {
  margin: 0 0 0.75rem;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: rgba(var(--qacc, 67, 122, 34), 0.88);
}

.quest-page--quest-4 .quest-4-records {
  display: grid;
  gap: 0.65rem;
}

.quest-page--quest-4 .quest-4-records__block {
  display: grid;
  gap: 0.35rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-lg, 14px);
  border: 1px solid rgba(var(--qacc, 67, 122, 34), 0.16);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.8));
  box-shadow: 0 4px 16px rgba(41, 30, 36, 0.06);
}

.quest-page--quest-4 .quest-4-records__label {
  font-size: 0.8125rem;
  font-weight: 800;
  color: var(--color-primary);
}

.quest-page--quest-4 .quest-4-records__values {
  font-variant-numeric: tabular-nums;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: 0.02em;
  line-height: 1.45;
}

.quest-page--quest-5 {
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

/* Quest 5 — no cast row: dialogue-first story stack */
.quest-page--quest-5 .quest-story.stack-md {
  gap: 0.55rem;
}

.quest-page--quest-5 .quest-story__dialogues {
  padding-top: 0.35rem;
  max-width: min(40rem, 100%);
}

.quest-page--quest-6 {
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

/* Quest 6 — no cast row: tighter story stack; dialogue thread reads as primary */
.quest-page--quest-6 .quest-story.stack-md {
  gap: 0.55rem;
}

.quest-page--quest-6 .quest-story__dialogues {
  padding-top: 0.35rem;
  max-width: min(40rem, 100%);
}

/* Quest 6 — Temperature Data (inherits --qacc from QuestLayout) */
.quest-page--quest-6 .quest-5-data__header {
  margin-bottom: clamp(0.85rem, 2.5vw, 1.15rem);
}

.quest-page--quest-6 .quest-5-data__title {
  margin: 0 0 0.5rem;
  font-size: clamp(1.2rem, 2.2vw, 1.45rem);
  font-weight: 800;
  color: var(--color-primary);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.quest-page--quest-6 .quest-5-data__hint {
  margin: 0;
  max-width: 40rem;
  font-size: clamp(0.92rem, 1.4vw, 1.02rem);
  line-height: 1.6;
  color: var(--color-text);
  opacity: 0.88;
}

.quest-page--quest-6 .quest-5-data__body {
  display: grid;
  gap: 0.85rem;
  max-width: min(36rem, 100%);
}

.quest-page--quest-6 .quest-5-weather-card {
  margin: 0;
  padding: 1rem 1.15rem;
  border-radius: var(--radius-lg, 14px);
  border: 1px solid rgba(var(--qacc, 0, 100, 148), 0.18);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(255, 255, 255, 0.82));
  box-shadow: 0 4px 18px rgba(41, 30, 36, 0.06);
}

.quest-page--quest-6 .quest-5-weather-card__heading {
  margin: 0 0 0.65rem;
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: rgba(var(--qacc, 0, 100, 148), 0.9);
}

.quest-page--quest-6 .quest-5-weather-card__metric {
  display: grid;
  gap: 0.4rem;
}

.quest-page--quest-6 .quest-5-weather-card__label {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--color-primary);
}

.quest-page--quest-6 .quest-5-weather-card__values {
  margin: 0;
  font-variant-numeric: tabular-nums;
  font-size: clamp(1.05rem, 2vw, 1.2rem);
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.5;
  color: var(--color-text);
  word-break: break-word;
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

/* Shared story thread: medium-long dialogue bars; L/R rows align via DialogueBox align-self */
.quest-story__dialogues,
.quest2-story__dialogues {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.45rem;
  width: 100%;
  max-width: min(42rem, 100%);
  margin-inline: auto;
  box-sizing: border-box;
  margin-top: 0.05rem;
  padding-top: clamp(0.45rem, 1.2vw, 0.72rem);
}

/* Tighter handoff from cast row into the thread (stack-md alone is looser) */
.quest-story.stack-md {
  gap: 0.72rem;
}

/* Quest 2 — story panel (section 2): scenario + characters + scorecard + ring + dialogues */
.quest2-story {
  display: flex;
  flex-direction: column;
  gap: clamp(0.78rem, 1.75vw, 1.15rem);
}

.quest2-story__header {
  text-align: center;
  max-width: min(42rem, 100%);
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.quest2-story__title {
  margin: 0;
  text-wrap: balance;
}

.quest2-story__scenario {
  margin: 0;
  font-size: clamp(0.98rem, 2vw, 1.08rem);
  line-height: 1.65;
  max-width: 48ch;
  margin-inline: auto;
}

.quest2-story__intro-lead {
  max-width: min(48ch, 100%);
}

/* Row-aligned pairs: Team Ginebra img + card, Team TNT img + card; ring spans both rows */
.quest2-story__body {
  display: grid;
  grid-template-columns: minmax(6.5rem, 0.95fr) minmax(0, 1.35fr) minmax(6rem, 0.95fr);
  grid-template-rows: auto auto auto;
  gap: clamp(0.65rem, 1.8vw, 1.05rem) clamp(0.75rem, 2vw, 1.25rem);
  align-items: center;
  width: 100%;
  max-width: none;
  margin-inline: 0;
}

.quest2-story__char {
  display: block;
  width: 100%;
  max-width: min(15rem, 100%);
  height: auto;
  object-fit: contain;
  object-position: center bottom;
  filter: drop-shadow(0 10px 22px rgba(44, 32, 37, 0.12));
}

.quest2-story__char--a {
  grid-column: 1;
  grid-row: 1;
  justify-self: center;
  max-height: clamp(180px, 30vw, 280px);
}

.quest2-story__data-block--pair-a {
  grid-column: 2;
  grid-row: 1;
  align-self: center;
  min-width: 0;
}

.quest2-story__ring-wrap {
  grid-column: 3;
  grid-row: 1 / span 2;
  display: flex;
  justify-content: center;
  align-items: center;
  align-self: center;
  padding: 0.25rem 0;
}

.quest2-story__char--b {
  grid-column: 1;
  grid-row: 2;
  justify-self: center;
  max-height: clamp(172px, 28vw, 268px);
}

.quest2-story__data-block--pair-b {
  grid-column: 2;
  grid-row: 2;
  align-self: center;
  min-width: 0;
}

.quest2-story__data-block {
  padding: 0.8rem 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(56, 133, 118, 0.14);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.88), rgba(247, 251, 250, 0.72)),
    rgba(255, 255, 255, 0.5);
  box-shadow: 0 8px 20px rgba(56, 133, 118, 0.06);
}

.quest2-story__data-label {
  display: block;
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgb(56, 133, 118);
  margin-bottom: 0.35rem;
}

.quest2-story__data-values {
  margin: 0;
  font-size: clamp(1rem, 2.2vw, 1.12rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--color-text);
  line-height: 1.45;
  word-break: break-word;
}

.quest2-story__hint {
  grid-column: 1 / 3;
  grid-row: 3;
  justify-self: center;
  margin: 0;
  text-align: center;
  max-width: 40rem;
  font-size: clamp(0.92rem, 1.9vw, 1.02rem);
  color: var(--color-text-soft);
  line-height: 1.6;
  font-weight: 600;
}

.quest2-story__ring {
  width: min(11rem, 100%);
  max-width: 180px;
  height: auto;
  object-fit: contain;
  filter: drop-shadow(0 12px 24px rgba(44, 32, 37, 0.1));
}

.quest2-story__dialogues {
  border-top-color: rgba(56, 133, 118, 0.12);
}

@media (max-width: 820px) {
  .quest2-story__body {
    grid-template-columns: minmax(5.5rem, 0.85fr) minmax(0, 1.4fr);
    grid-template-rows: auto auto auto auto;
  }

  .quest2-story__ring-wrap {
    grid-column: 1 / -1;
    grid-row: 1;
    align-self: center;
    padding: 0.15rem 0 0.35rem;
  }

  .quest2-story__char--a {
    grid-column: 1;
    grid-row: 2;
    max-height: clamp(150px, 34vw, 220px);
  }

  .quest2-story__data-block--pair-a {
    grid-column: 2;
    grid-row: 2;
  }

  .quest2-story__char--b {
    grid-column: 1;
    grid-row: 3;
    max-height: clamp(142px, 32vw, 210px);
  }

  .quest2-story__data-block--pair-b {
    grid-column: 2;
    grid-row: 3;
  }

  .quest2-story__hint {
    grid-column: 1 / -1;
    grid-row: 4;
  }

  .quest2-story__ring {
    max-width: 160px;
  }
}

@media (max-width: 560px) {
  .quest2-story__body {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto auto auto auto;
    gap: 0.55rem 0.65rem;
  }

  .quest2-story__ring-wrap {
    grid-column: 1 / -1;
    grid-row: 1;
  }

  .quest2-story__char--a {
    grid-column: 1;
    grid-row: 2;
    max-width: 100%;
    max-height: clamp(128px, 38vw, 195px);
  }

  .quest2-story__data-block--pair-a {
    grid-column: 2;
    grid-row: 2;
    align-self: center;
  }

  .quest2-story__char--b {
    grid-column: 1;
    grid-row: 3;
    max-width: 100%;
    max-height: clamp(122px, 36vw, 188px);
  }

  .quest2-story__data-block--pair-b {
    grid-column: 2;
    grid-row: 3;
    align-self: center;
  }

  .quest2-story__hint {
    grid-column: 1 / -1;
    grid-row: 4;
    padding-inline: 0.15rem;
  }

  .quest2-story__ring {
    max-width: 140px;
  }

  .quest2-story__data-block {
    padding: 0.65rem 0.75rem;
  }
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
  .preview-toolbar {
    flex-direction: column;
  }

  .preview-toolbar__button {
    width: 100%;
  }
}
</style>
