<script setup>
import SummaryCard from '@/components/SummaryCard.vue'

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

function updateField(key, value) {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value
  })
}

function getQuestionResult(key) {
  return props.result?.questionResults?.[key] || null
}

function formatAnswer(value) {
  return String(value || '').trim() || 'No answer'
}
</script>

<template>
  <form class="assessment-form stack-lg" @submit.prevent="emit('submit')">
    <div v-if="task.introLines?.length" class="assessment-form__intro">
      <span class="eyebrow">{{ task.introEyebrow || 'Royal Assessment' }}</span>
      <p v-for="line in task.introLines" :key="line" class="assessment-form__intro-line">
        {{ line }}
      </p>
    </div>

    <div class="assessment-form__sections">
      <section v-for="section in task.sections" :key="section.id" class="assessment-section">
        <div class="assessment-section__header">
          <div class="stack-sm">
            <h4 class="heading-sm">{{ section.title }}</h4>
            <p class="text-soft">{{ section.instruction }}</p>
          </div>
          <span v-if="result" class="assessment-section__score">
            {{ result.sectionResults?.find((item) => item.id === section.id)?.correctCount || 0 }}/{{
              result.sectionResults?.find((item) => item.id === section.id)?.totalQuestions || 0
            }}
          </span>
        </div>

        <div class="assessment-section__questions">
          <article
            v-for="question in section.questions"
            :key="question.key"
            class="assessment-question"
            :class="{
              'assessment-question--correct': getQuestionResult(question.key)?.correct,
              'assessment-question--incorrect':
                result && getQuestionResult(question.key) && !getQuestionResult(question.key)?.correct
            }"
          >
            <div class="assessment-question__top">
              <span class="assessment-question__number">Question {{ question.number }}</span>
              <span
                v-if="getQuestionResult(question.key)"
                class="assessment-question__status"
                :class="{
                  'assessment-question__status--correct': getQuestionResult(question.key)?.correct,
                  'assessment-question__status--incorrect': !getQuestionResult(question.key)?.correct
                }"
              >
                {{ getQuestionResult(question.key)?.correct ? 'Correct' : 'Incorrect' }}
              </span>
            </div>

            <p class="assessment-question__prompt">{{ question.prompt }}</p>

            <div v-if="question.input === 'radio'" class="stack-sm">
              <label
                v-for="option in question.options"
                :key="option"
                class="quiz-option"
                :class="{ 'quiz-option--selected': modelValue[question.key] === option }"
              >
                <input
                  :checked="modelValue[question.key] === option"
                  :disabled="disabled"
                  type="radio"
                  :name="question.key"
                  :value="option"
                  @change="updateField(question.key, option)"
                />
                <span class="quiz-option__indicator" aria-hidden="true"></span>
                <span>{{ option }}</span>
              </label>
            </div>

            <input
              v-else
              class="field-input assessment-question__input"
              :disabled="disabled"
              :inputmode="question.inputMode || 'text'"
              :placeholder="question.placeholder || ''"
              :value="modelValue[question.key] || ''"
              @input="updateField(question.key, $event.target.value)"
            />

            <div
              v-if="getQuestionResult(question.key)"
              class="assessment-question__feedback"
              :class="{
                'assessment-question__feedback--correct': getQuestionResult(question.key)?.correct,
                'assessment-question__feedback--incorrect': !getQuestionResult(question.key)?.correct
              }"
            >
              <p><strong>Your answer:</strong> {{ formatAnswer(getQuestionResult(question.key)?.userAnswer) }}</p>
              <p><strong>Correct answer:</strong> {{ formatAnswer(getQuestionResult(question.key)?.correctAnswer) }}</p>
              <p v-if="getQuestionResult(question.key)?.explanation" class="text-soft">
                {{ getQuestionResult(question.key)?.explanation }}
              </p>
            </div>
          </article>
        </div>
      </section>
    </div>

    <button class="button button-primary" type="submit" :disabled="disabled">
      {{ submitLabel }}
    </button>

    <SummaryCard
      v-if="result"
      title="Royal Trial Results"
      :description="
        result.passed
          ? `You reached the ${result.passScore}% mastery mark.`
          : 'You have not reached the mastery mark yet. Review the corrections below before trying again.'
      "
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

.assessment-section__questions {
  display: grid;
  gap: 0.9rem;
}

.assessment-question {
  display: grid;
  gap: 0.85rem;
  padding: 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background: rgba(255, 255, 255, 0.76);
  transition:
    border-color var(--transition-base),
    box-shadow var(--transition-base),
    transform var(--transition-base);
}

.assessment-question:hover {
  transform: translateY(-1px);
  border-color: rgba(135, 76, 98, 0.18);
  box-shadow: 0 12px 22px rgba(89, 122, 116, 0.08);
}

.assessment-question--correct {
  border-color: rgba(66, 133, 104, 0.28);
}

.assessment-question--incorrect {
  border-color: rgba(181, 84, 84, 0.22);
}

.assessment-question__top {
  display: flex;
  gap: 0.8rem;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
}

.assessment-question__number {
  color: var(--color-primary);
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.assessment-question__status {
  display: inline-flex;
  align-items: center;
  min-height: 1.9rem;
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 800;
}

.assessment-question__status--correct {
  background: rgba(167, 210, 203, 0.34);
  color: #28574d;
}

.assessment-question__status--incorrect {
  background: rgba(181, 84, 84, 0.16);
  color: #8f2436;
}

.assessment-question__prompt {
  margin: 0;
  line-height: 1.65;
  color: var(--color-text);
}

.assessment-question__input {
  min-height: 52px;
}

.assessment-question__feedback {
  display: grid;
  gap: 0.4rem;
  padding: 0.9rem 1rem;
  border-radius: calc(var(--radius-lg) - 4px);
}

.assessment-question__feedback--correct {
  background: rgba(167, 210, 203, 0.18);
}

.assessment-question__feedback--incorrect {
  background: rgba(181, 84, 84, 0.08);
}

.assessment-question__feedback p {
  margin: 0;
  line-height: 1.6;
}

.assessment-question__feedback strong,
.assessment-result__stat strong {
  color: var(--color-primary);
}

.assessment-result__grid {
  display: grid;
  gap: 0.85rem;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
}

.assessment-result__stat {
  display: grid;
  gap: 0.35rem;
  padding: 0.95rem 1rem;
  border-radius: calc(var(--radius-lg) - 4px);
  background: rgba(255, 255, 255, 0.72);
}

.assessment-result__stat p {
  margin: 0;
  color: var(--color-text-soft);
  font-weight: 800;
}

.quiz-option {
  display: flex;
  gap: 0.85rem;
  align-items: center;
  padding: 0.95rem 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.78);
  transition:
    transform var(--transition-base),
    border-color var(--transition-base),
    background var(--transition-base),
    box-shadow var(--transition-base);
}

.quiz-option:hover {
  transform: translateY(-1px);
  border-color: rgba(135, 76, 98, 0.24);
  box-shadow: 0 12px 22px rgba(89, 122, 116, 0.08);
}

.quiz-option--selected {
  transform: translateY(-1px);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 36%),
    rgba(167, 210, 203, 0.3);
  border-color: rgba(135, 76, 98, 0.28);
  box-shadow: 0 14px 28px rgba(89, 122, 116, 0.1);
}

.quiz-option__indicator {
  width: 16px;
  height: 16px;
  border-radius: 999px;
  border: 2px solid rgba(135, 76, 98, 0.26);
  background: rgba(255, 255, 255, 0.82);
  transition:
    transform var(--transition-base),
    background var(--transition-base),
    border-color var(--transition-base);
}

.quiz-option--selected .quiz-option__indicator {
  border-color: var(--color-primary);
  background: radial-gradient(circle, var(--color-primary) 0 45%, transparent 48%);
  transform: scale(1.08);
}

@media (max-width: 760px) {
  .assessment-section__header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
