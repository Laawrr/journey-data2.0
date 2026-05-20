<script setup>
import { computed } from 'vue'
import SummaryCard from '@/components/SummaryCard.vue'
import QuestRubric from '@/components/quest/QuestRubric.vue'
import QuestQuestionField from '@/components/quest/QuestQuestionField.vue'
import { getQuestRubric } from '@/data/questRubrics'

const props = defineProps({
  task: {
    type: Object,
    required: true
  },
  modelValue: {
    type: Object,
    default: () => ({})
  },
  result: {
    type: Object,
    default: null
  },
  disabled: {
    type: Boolean,
    default: false
  },
  submitLabel: {
    type: String,
    default: 'Check My Work'
  },
  reviewMode: {
    type: Boolean,
    default: false
  },
  answerKeyMode: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const resultDescription = computed(() => {
  if (!props.result) {
    return ''
  }

  if (props.task?.mode === 'assessment' && typeof props.result.passScore === 'number') {
    return props.result.passed
      ? `You reached the ${props.result.passScore}% pass mark.`
      : 'You have not reached the pass mark yet. Read the notes and try again.'
  }

  return props.result.passed
    ? 'You cleared this chapter task.'
    : 'Some questions still need a fix. Read the notes and try again.'
})

const showResultSummary = computed(() => {
  if (!props.result) {
    return false
  }

  return Boolean(props.result.totalPoints > 0 || Object.keys(props.result.questionResults || {}).length)
})

const showPartLabels = computed(() => props.task?.questId === 'quest-5')
const rubric = computed(() => getQuestRubric(props.task?.questId))

function getVisibleSectionTitle(section) {
  const title = String(section?.title || '').trim()

  if (!title) {
    return ''
  }

  if (/^main$/i.test(title)) {
    return ''
  }

  if (!showPartLabels.value && /^part\s*\d+$/i.test(title)) {
    return ''
  }

  return title
}

function shouldRenderSectionHeader(section) {
  return (
    showPartLabels.value ||
    Boolean(getVisibleSectionTitle(section)) ||
    Boolean(section?.promptText) ||
    Boolean(!props.reviewMode && props.result && props.result.sectionResults?.length)
  )
}

function updateField(questionKey, value) {
  emit('update:modelValue', {
    ...props.modelValue,
    [questionKey]: value
  })
}

function getQuestionResult(key) {
  if (props.reviewMode && !props.answerKeyMode) {
    return null
  }

  return props.result?.questionResults?.[key] || null
}

function onFormSubmit() {
  if (props.reviewMode || props.answerKeyMode) {
    return
  }

  emit('submit')
}
</script>

<template>
  <form class="assessment-form stack-lg" @submit.prevent="onFormSubmit">
    <div v-if="task.introLines?.length" class="assessment-form__intro">
      <span v-if="!reviewMode && !answerKeyMode" class="eyebrow">{{ task.introEyebrow || 'Story Task' }}</span>
      <p v-for="line in task.introLines" :key="line" class="assessment-form__intro-line">
        {{ line }}
      </p>
    </div>

    <QuestRubric v-if="rubric" :rubric="rubric" />

    <div class="assessment-form__sections">
      <section v-for="(section, index) in task.sections" :key="section.id" class="assessment-section">
        <div v-if="shouldRenderSectionHeader(section)" class="assessment-section__header">
          <div class="stack-sm">
            <p v-if="showPartLabels" class="assessment-section__eyebrow">Part {{ index + 1 }}</p>
            <h4 v-if="getVisibleSectionTitle(section)" class="heading-sm">{{ getVisibleSectionTitle(section) }}</h4>
            <p v-if="section.promptText" class="text-soft">{{ section.promptText }}</p>
          </div>
          <span
            v-if="!reviewMode && result && result.sectionResults?.length"
            class="assessment-section__score"
          >
            {{ result.sectionResults?.find((item) => item.id === section.id)?.correctCount || 0 }}/{{
              result.sectionResults?.find((item) => item.id === section.id)?.totalQuestions || 0
            }}
          </span>
        </div>

        <div class="assessment-section__questions">
          <QuestQuestionField
            v-for="question in section.questions"
            :key="question.key"
            :question="question"
            :model-value="modelValue[question.key] || ''"
            :disabled="disabled"
            :review-mode="reviewMode"
            :answer-key-mode="answerKeyMode"
            :result="getQuestionResult(question.key)"
            @update:model-value="updateField(question.key, $event)"
          />
        </div>
      </section>
    </div>

    <button v-if="!reviewMode && !answerKeyMode" class="button button-primary" type="submit" :disabled="disabled">
      {{ submitLabel }}
    </button>

    <SummaryCard
      v-if="showResultSummary"
      title="Chapter Check"
      :description="resultDescription"
      tone="accent"
    >
      <div class="assessment-result__grid">
        <article class="assessment-result__stat">
          <strong>Score</strong>
          <p>{{ result.scorePercent }}%</p>
        </article>
        <article class="assessment-result__stat">
          <strong>Right</strong>
          <p>{{ result.correctCount }}/{{ result.totalQuestions }}</p>
        </article>
        <article class="assessment-result__stat">
          <strong>Status</strong>
          <p>{{ result.passed ? 'Cleared' : 'Keep Going' }}</p>
        </article>
      </div>
    </SummaryCard>
  </form>
</template>

<style scoped>
.assessment-form__intro {
  display: grid;
  gap: 0.7rem;
  padding: 1.1rem 1.15rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--assessment-card-border, rgba(135, 76, 98, 0.1));
  background:
    radial-gradient(circle at top right, var(--assessment-intro-glow, rgba(242, 211, 136, 0.22)), transparent 42%),
    var(--assessment-intro-bg, rgba(255, 255, 255, 0.76));
}

.assessment-form__intro-line {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(1.05rem, 2.2vw, 1.35rem);
  color: var(--color-primary);
  line-height: 1.45;
}

.assessment-form__sections {
  display: grid;
  gap: 1rem;
}

.assessment-section {
  display: grid;
  gap: 1rem;
  padding: 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--assessment-card-border, rgba(135, 76, 98, 0.1));
  background:
    linear-gradient(
      180deg,
      var(--assessment-card-top, rgba(255, 255, 255, 0.82)),
      var(--assessment-card-bottom, rgba(247, 251, 250, 0.7))
    ),
    var(--assessment-card-base, rgba(255, 255, 255, 0.54));
}

.assessment-section__header {
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  align-items: flex-start;
}

.assessment-section__eyebrow {
  margin: 0;
  color: var(--color-primary);
  font-size: 0.76rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.assessment-section__score {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0.35rem 0.8rem;
  border-radius: 999px;
  background: rgba(242, 211, 136, 0.24);
  color: #6b4e13;
  font-weight: 800;
}

.assessment-section__questions,
.assessment-result__grid {
  display: grid;
  gap: 0.9rem;
}

.assessment-result__grid {
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
}

.assessment-result__stat {
  display: grid;
  gap: 0.35rem;
  padding: 0.95rem 1rem;
  border-radius: calc(var(--radius-lg) - 4px);
  background: rgba(255, 255, 255, 0.72);
}

.assessment-result__stat strong {
  color: var(--color-primary);
}

.assessment-result__stat p {
  margin: 0;
  color: var(--color-text-soft);
  font-weight: 800;
}

@media (max-width: 760px) {
  .assessment-section__header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
