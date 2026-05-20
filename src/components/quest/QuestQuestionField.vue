<script setup>
import { computed } from 'vue'
import { evaluateMathExpression, formatMathPreviewValue } from '@/services/mathExpressions'

const props = defineProps({
  question: {
    type: Object,
    required: true
  },
  modelValue: {
    type: [String, Number],
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  result: {
    type: Object,
    default: null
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

const emit = defineEmits(['update:modelValue'])

const fieldLocked = computed(() => props.disabled || props.reviewMode || props.answerKeyMode)
const inputDisabled = computed(() => props.disabled)
const inputReadonly = computed(() => props.reviewMode || props.answerKeyMode)

const mathPreview = computed(() => {
  if (props.reviewMode || !props.question?.isMathEnabled) {
    return null
  }

  const expressionResult = evaluateMathExpression(props.modelValue)

  if (!String(props.modelValue || '').trim()) {
    return null
  }

  if (!expressionResult.valid) {
    return {
      valid: false,
      value: '',
      error: expressionResult.error
    }
  }

  return {
    valid: true,
    value: formatMathPreviewValue(expressionResult.value),
    error: ''
  }
})

function updateValue(value) {
  if (fieldLocked.value) {
    return
  }
  emit('update:modelValue', value)
}

function formatAnswer(value) {
  return String(value || '').trim() || 'No answer'
}

function isCorrectOption(option) {
  return (
    props.answerKeyMode &&
    props.result?.correctAnswer &&
    String(props.result.correctAnswer).trim() === String(option || '').trim()
  )
}
</script>

<template>
  <article
    class="question-field"
    :class="{
      'question-field--correct': !reviewMode && result?.correct,
      'question-field--incorrect': !reviewMode && result && result.correct === false,
      'question-field--review': reviewMode,
      'question-field--answer-key': answerKeyMode
    }"
  >
    <div class="question-field__top">
      <div class="question-field__heading">
        <span class="question-field__number">Question {{ question.number }}</span>
        <span v-if="question.required && !reviewMode" class="question-field__required">Required</span>
      </div>
      <span
        v-if="result && !reviewMode"
        class="question-field__status"
        :class="{
          'question-field__status--correct': result.correct,
          'question-field__status--incorrect': result.correct === false
        }"
      >
        {{ result.correct ? 'Right' : 'Check Again' }}
      </span>
    </div>

    <p class="question-field__prompt">{{ question.question }}</p>
    <p v-if="question.promptText" class="question-field__help">{{ question.promptText }}</p>

    <div v-if="question.renderType === 'radio'" class="question-field__options">
      <label
        v-for="option in question.possibleAnswers"
        :key="option"
        class="question-field__option"
        :class="{
          'question-field__option--selected': String(modelValue || '') === option,
          'question-field__option--correct': isCorrectOption(option)
        }"
      >
        <input
          class="question-field__radio"
          :checked="String(modelValue || '') === option"
          :disabled="fieldLocked"
          type="radio"
          :name="question.key"
          :value="option"
          @change="updateValue(option)"
        />
        <span class="question-field__indicator" aria-hidden="true"></span>
        <span>{{ option }}</span>
      </label>
      <p v-if="!question.possibleAnswers.length" class="question-field__missing">
        Answer choices are not ready for this question yet.
      </p>
    </div>

    <div v-else class="question-field__input-shell">
      <textarea
        v-if="question.renderType === 'textarea'"
        class="field-textarea question-field__textarea"
        :disabled="inputDisabled"
        :readonly="inputReadonly"
        :placeholder="
          question.isMathEnabled ? 'Write your math work or answer.' : 'Write your answer.'
        "
        :value="modelValue || ''"
        @input="updateValue($event.target.value)"
      ></textarea>

      <input
        v-else
        class="field-input question-field__input"
        :disabled="inputDisabled"
        :readonly="inputReadonly"
        :inputmode="question.isMathEnabled ? 'text' : question.inputMode || 'text'"
        :placeholder="question.isMathEnabled ? 'Type your math work or final answer.' : 'Type your answer.'"
        :value="modelValue || ''"
        @input="updateValue($event.target.value)"
      />

      <div v-if="question.isMathEnabled" class="question-field__math-tools">
        <p
          v-if="mathPreview"
          class="question-field__math-preview"
          :class="{ 'question-field__math-preview--invalid': !mathPreview.valid }"
        >
          {{ mathPreview.valid ? `Quick check: ${mathPreview.value}` : mathPreview.error }}
        </p>
      </div>
    </div>

    <div
      v-if="result && (!reviewMode || answerKeyMode)"
      class="question-field__feedback"
      :class="{
        'question-field__feedback--correct': result.correct,
        'question-field__feedback--incorrect': result.correct === false
      }"
    >
      <p v-if="!answerKeyMode"><strong>Your answer:</strong> {{ formatAnswer(result.userAnswer) }}</p>
      <p
        v-if="
          (result.correct || answerKeyMode) &&
          result.correctAnswer !== undefined &&
          result.correctAnswer !== null &&
          result.correctAnswer !== ''
        "
      >
        <strong>Right answer:</strong> {{ formatAnswer(result.correctAnswer) }}
      </p>
      <p v-if="(result.correct || answerKeyMode) && result.explanation" class="text-soft">{{ result.explanation }}</p>
    </div>
  </article>
</template>

<style scoped>
.question-field {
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

.question-field:hover:not(.question-field--review) {
  transform: translateY(-1px);
  border-color: rgba(135, 76, 98, 0.18);
  box-shadow: 0 12px 22px rgba(89, 122, 116, 0.08);
}

.question-field--review {
  opacity: 0.98;
}

.question-field--answer-key {
  border-color: rgba(66, 133, 104, 0.24);
}

.question-field--review .question-field__input,
.question-field--review .question-field__textarea {
  cursor: default;
}

.question-field--correct {
  border-color: rgba(66, 133, 104, 0.28);
}

.question-field--incorrect {
  border-color: rgba(181, 84, 84, 0.22);
}

.question-field__top,
.question-field__heading {
  display: flex;
  gap: 0.8rem;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
}

.question-field__number {
  color: var(--color-primary);
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.question-field__required,
.question-field__status {
  display: inline-flex;
  align-items: center;
  min-height: 1.9rem;
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 800;
}

.question-field__required {
  background: rgba(242, 211, 136, 0.18);
  color: #7a5713;
}

.question-field__status--correct {
  background: rgba(167, 210, 203, 0.34);
  color: #28574d;
}

.question-field__status--incorrect {
  background: rgba(181, 84, 84, 0.16);
  color: #8f2436;
}

.question-field__prompt,
.question-field__help,
.question-field__math-preview,
.question-field__feedback p,
.question-field__missing {
  margin: 0;
  line-height: 1.65;
}

.question-field__help {
  color: var(--color-text-soft);
}

.question-field__missing {
  padding: 0.95rem 1rem;
  border-radius: var(--radius-lg);
  border: 1px dashed rgba(135, 76, 98, 0.2);
  background: rgba(255, 255, 255, 0.62);
  color: var(--color-text-soft);
}

.question-field__options,
.question-field__input-shell,
.question-field__math-tools {
  display: grid;
  gap: 0.8rem;
}

.question-field__option {
  position: relative;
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
  cursor: pointer;
}

.question-field__option:hover {
  transform: translateY(-1px);
  border-color: rgba(135, 76, 98, 0.24);
  box-shadow: 0 12px 22px rgba(89, 122, 116, 0.08);
}

.question-field__option:focus-within {
  border-color: rgba(135, 76, 98, 0.34);
  box-shadow: 0 0 0 3px rgba(135, 76, 98, 0.12);
}

.question-field__option--selected {
  transform: translateY(-1px);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 36%),
    rgba(167, 210, 203, 0.3);
  border-color: rgba(135, 76, 98, 0.28);
  box-shadow: 0 14px 28px rgba(89, 122, 116, 0.1);
}

.question-field__option--correct {
  background:
    radial-gradient(circle at top right, rgba(167, 210, 203, 0.24), transparent 36%),
    rgba(167, 210, 203, 0.2);
  border-color: rgba(66, 133, 104, 0.34);
}

.question-field__radio {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  opacity: 0;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
  appearance: none;
  -webkit-appearance: none;
}

.question-field__radio:disabled + .question-field__indicator {
  opacity: 0.62;
}

.question-field__indicator {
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

.question-field__option--selected .question-field__indicator {
  border-color: var(--color-primary);
  background: radial-gradient(circle, var(--color-primary) 0 45%, transparent 48%);
  transform: scale(1.08);
}

.question-field--review .question-field__option:hover {
  transform: none;
  box-shadow: none;
}

.question-field__input,
.question-field__textarea {
  min-height: 52px;
}

.question-field__textarea {
  min-height: 140px;
}

.question-field__math-preview {
  color: var(--color-primary);
  font-weight: 700;
}

.question-field__math-preview--invalid {
  color: #8f2436;
}

.question-field__feedback {
  display: grid;
  gap: 0.4rem;
  padding: 0.9rem 1rem;
  border-radius: calc(var(--radius-lg) - 4px);
}

.question-field__feedback--correct {
  background: rgba(167, 210, 203, 0.18);
}

.question-field__feedback--incorrect {
  background: rgba(181, 84, 84, 0.08);
}

.question-field__feedback strong {
  color: var(--color-primary);
}

@media (max-width: 640px) {
  .question-field {
    padding: 0.9rem;
  }
}
</style>
