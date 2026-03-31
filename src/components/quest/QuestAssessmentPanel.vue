<script setup>
import { computed } from 'vue'
import SummaryCard from '@/components/SummaryCard.vue'
import QuestQuestionField from '@/components/quest/QuestQuestionField.vue'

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
    default: 'Submit Answers'
  }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const resultDescription = computed(() => {
  if (!props.result) {
    return ''
  }

  if (props.task?.mode === 'assessment' && typeof props.result.passScore === 'number') {
    return props.result.passed
      ? `You reached the ${props.result.passScore}% mastery mark.`
      : 'You have not reached the mastery mark yet. Review the corrections below before trying again.'
  }

  return props.result.passed
    ? 'The required sheet-based checks were completed successfully.'
    : 'Some required checks were not satisfied yet. Review the feedback and try again.'
})

const showResultSummary = computed(() => {
  if (!props.result) {
    return false
  }

  return Boolean(props.result.totalPoints > 0 || Object.keys(props.result.questionResults || {}).length)
})

function updateField(questionKey, value) {
  emit('update:modelValue', {
    ...props.modelValue,
    [questionKey]: value
  })
}

function getQuestionResult(key) {
  return props.result?.questionResults?.[key] || null
}
</script>

<template>
  <form class="assessment-form stack-lg" @submit.prevent="emit('submit')">
    <div v-if="task.introLines?.length" class="assessment-form__intro">
      <span class="eyebrow">{{ task.introEyebrow || 'Quest Activity' }}</span>
      <p v-for="line in task.introLines" :key="line" class="assessment-form__intro-line">
        {{ line }}
      </p>
    </div>

    <div class="assessment-form__sections">
      <section v-for="section in task.sections" :key="section.id" class="assessment-section">
        <div class="assessment-section__header">
          <div class="stack-sm">
            <h4 class="heading-sm">{{ section.title }}</h4>
            <p v-if="section.promptText" class="text-soft">{{ section.promptText }}</p>
          </div>
          <span v-if="result && result.sectionResults?.length" class="assessment-section__score">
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
            :result="getQuestionResult(question.key)"
            @update:model-value="updateField(question.key, $event)"
          />
        </div>
      </section>
    </div>

    <button class="button button-primary" type="submit" :disabled="disabled">
      {{ submitLabel }}
    </button>

    <SummaryCard
      v-if="showResultSummary"
      title="Quest Results"
      :description="resultDescription"
      tone="accent"
    >
      <div class="assessment-result__grid">
        <article class="assessment-result__stat">
          <strong>Score</strong>
          <p>{{ result.scorePercent }}%</p>
        </article>
        <article class="assessment-result__stat">
          <strong>Correct Answers</strong>
          <p>{{ result.correctCount }}/{{ result.totalQuestions }}</p>
        </article>
        <article class="assessment-result__stat">
          <strong>Status</strong>
          <p>{{ result.passed ? 'Passed' : 'Not Yet Passed' }}</p>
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
  border: 1px solid rgba(135, 76, 98, 0.1);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.22), transparent 42%),
    rgba(255, 255, 255, 0.76);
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
  border: 1px solid rgba(135, 76, 98, 0.1);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.82), rgba(247, 251, 250, 0.7)),
    rgba(255, 255, 255, 0.54);
}

.assessment-section__header {
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  align-items: flex-start;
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
