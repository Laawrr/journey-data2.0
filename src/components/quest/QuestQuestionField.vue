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
  }
})

const emit = defineEmits(['update:modelValue'])

const mathPreview = computed(() => {
  if (!props.question?.isMathEnabled) {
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

const mathKeys = ['+', '-', '*', '/', '(', ')']

function updateValue(value) {
  emit('update:modelValue', value)
}

function insertMathSymbol(symbol) {
  if (props.disabled) {
    return
  }

  const currentValue = String(props.modelValue || '')
  updateValue(`${currentValue}${symbol}`)
}

function formatAnswer(value) {
  return String(value || '').trim() || 'No answer'
}
</script>

<template>
  <article
    class="question-field"
    :class="{
      'question-field--correct': result?.correct,
      'question-field--incorrect': result && result.correct === false
    }"
  >
    <div class="question-field__top">
      <div class="question-field__heading">
        <span class="question-field__number">Question {{ question.number }}</span>
        <span v-if="question.required" class="question-field__required">Required</span>
      </div>
      <span
        v-if="result"
        class="question-field__status"
        :class="{
          'question-field__status--correct': result.correct,
          'question-field__status--incorrect': result.correct === false
        }"
      >
        {{ result.correct ? 'Correct' : 'Incorrect' }}
      </span>
    </div>

    <p class="question-field__prompt">{{ question.question }}</p>
    <p v-if="question.promptText" class="question-field__help">{{ question.promptText }}</p>

    <div v-if="question.renderType === 'radio'" class="question-field__options">
      <label
        v-for="option in question.possibleAnswers"
        :key="option"
        class="question-field__option"
        :class="{ 'question-field__option--selected': String(modelValue || '') === option }"
      >
        <input
          :checked="String(modelValue || '') === option"
          :disabled="disabled"
          type="radio"
          :name="question.key"
          :value="option"
          @change="updateValue(option)"
        />
        <span class="question-field__indicator" aria-hidden="true"></span>
        <span>{{ option }}</span>
      </label>
      <p v-if="!question.possibleAnswers.length" class="question-field__missing">
        Answer choices are missing from Google Sheets for this question.
      </p>
    </div>

    <div v-else class="question-field__input-shell">
      <textarea
        v-if="question.renderType === 'textarea'"
        class="field-textarea question-field__textarea"
        :disabled="disabled"
        :placeholder="
          question.isMathEnabled ? 'Type your mathematical reasoning here.' : 'Write your answer here.'
        "
        :value="modelValue || ''"
        @input="updateValue($event.target.value)"
      ></textarea>

      <input
        v-else
        class="field-input question-field__input"
        :disabled="disabled"
        :inputmode="question.isMathEnabled ? 'text' : question.inputMode || 'text'"
        :placeholder="
          question.isMathEnabled ? 'Type a math expression or final answer' : 'Type your answer'
        "
        :value="modelValue || ''"
        @input="updateValue($event.target.value)"
      />

      <div v-if="question.isMathEnabled" class="question-field__math-tools">
        <div class="question-field__symbols" aria-label="Math symbols">
          <button
            v-for="symbol in mathKeys"
            :key="symbol"
            class="question-field__symbol"
            type="button"
            :disabled="disabled"
            @click="insertMathSymbol(symbol)"
          >
            {{ symbol }}
          </button>
        </div>

        <p
          v-if="mathPreview"
          class="question-field__math-preview"
          :class="{ 'question-field__math-preview--invalid': !mathPreview.valid }"
        >
          {{ mathPreview.valid ? `Preview: ${mathPreview.value}` : mathPreview.error }}
        </p>
      </div>
    </div>

    <div
      v-if="result"
      class="question-field__feedback"
      :class="{
        'question-field__feedback--correct': result.correct,
        'question-field__feedback--incorrect': result.correct === false
      }"
    >
      <p><strong>Your answer:</strong> {{ formatAnswer(result.userAnswer) }}</p>
      <p
        v-if="
          result.correctAnswer !== undefined &&
          result.correctAnswer !== null &&
          result.correctAnswer !== ''
        "
      >
        <strong>Correct answer:</strong> {{ formatAnswer(result.correctAnswer) }}
      </p>
      <p v-if="result.explanation" class="text-soft">{{ result.explanation }}</p>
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

.question-field:hover {
  transform: translateY(-1px);
  border-color: rgba(135, 76, 98, 0.18);
  box-shadow: 0 12px 22px rgba(89, 122, 116, 0.08);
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
.question-field__math-tools,
.question-field__symbols {
  display: grid;
  gap: 0.8rem;
}

.question-field__option {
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

.question-field__option:hover {
  transform: translateY(-1px);
  border-color: rgba(135, 76, 98, 0.24);
  box-shadow: 0 12px 22px rgba(89, 122, 116, 0.08);
}

.question-field__option--selected {
  transform: translateY(-1px);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 36%),
    rgba(167, 210, 203, 0.3);
  border-color: rgba(135, 76, 98, 0.28);
  box-shadow: 0 14px 28px rgba(89, 122, 116, 0.1);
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

.question-field__input,
.question-field__textarea {
  min-height: 52px;
}

.question-field__textarea {
  min-height: 140px;
}

.question-field__symbols {
  grid-template-columns: repeat(auto-fit, minmax(42px, auto));
}

.question-field__symbol {
  min-height: 2.3rem;
  border: 1px solid rgba(135, 76, 98, 0.14);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.8);
  color: var(--color-primary);
  font-weight: 800;
  transition:
    background var(--transition-base),
    transform var(--transition-base),
    border-color var(--transition-base);
}

.question-field__symbol:hover:not(:disabled) {
  transform: translateY(-1px);
  border-color: rgba(135, 76, 98, 0.24);
  background: rgba(242, 211, 136, 0.18);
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

  .question-field__symbols {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
