<script setup>
import { computed, ref } from 'vue'
import { evaluateMathExpression, formatMathPreviewValue } from '@/services/mathExpressions'

const panelOpen = ref(false)
const expression = ref('')
const errorMessage = ref('')
const lastExpression = ref('')
const lastResult = ref('')

const calculatorKeys = [
  [
    { label: '7', value: '7' },
    { label: '8', value: '8' },
    { label: '9', value: '9' },
    { label: '/', value: '/' }
  ],
  [
    { label: '4', value: '4' },
    { label: '5', value: '5' },
    { label: '6', value: '6' },
    { label: 'x', value: 'x' }
  ],
  [
    { label: '1', value: '1' },
    { label: '2', value: '2' },
    { label: '3', value: '3' },
    { label: '-', value: '-' }
  ],
  [
    { label: '0', value: '0' },
    { label: '.', value: '.' },
    { label: '(', value: '(' },
    { label: ')', value: ')' }
  ],
  [
    { label: '+', value: '+' }
  ]
]

const liveResult = computed(() => {
  const value = String(expression.value || '').trim()

  if (!value) {
    return null
  }

  return evaluateMathExpression(value)
})

const liveResultLabel = computed(() => {
  if (!liveResult.value) {
    return 'Ready for a new math check.'
  }

  if (!liveResult.value.valid) {
    return liveResult.value.error || 'Check your math step.'
  }

  return `Result: ${formatMathPreviewValue(liveResult.value.value)}`
})

function togglePanel() {
  panelOpen.value = !panelOpen.value
}

function appendValue(value) {
  errorMessage.value = ''
  expression.value = `${expression.value}${value}`
}

function clearAll() {
  expression.value = ''
  errorMessage.value = ''
}

function deleteLastCharacter() {
  errorMessage.value = ''
  expression.value = expression.value.slice(0, -1)
}

function applyResult() {
  const result = evaluateMathExpression(expression.value)

  if (!result.valid) {
    errorMessage.value = result.error || 'I could not solve that math step.'
    return
  }

  errorMessage.value = ''
  lastExpression.value = expression.value
  lastResult.value = formatMathPreviewValue(result.value)
  expression.value = lastResult.value
}
</script>

<template>
  <section class="quest-calculator" data-narration-ignore="true">
    <div class="quest-calculator__header">
      <div class="quest-calculator__intro stack-sm">
        <h3 class="heading-sm">Quick Calculator</h3>
        <p class="text-soft">
          Check your math without leaving this chapter.
        </p>
      </div>

      <button class="button button-ghost quest-calculator__toggle" type="button" @click="togglePanel">
        {{ panelOpen ? 'Hide Helper' : 'Open Helper' }}
      </button>
    </div>

    <div v-if="panelOpen" class="quest-calculator__panel" data-narration-ignore="true">
      <label class="field-group">
        <span class="field-label">Math step</span>
        <input
          :value="expression"
          class="field-input quest-calculator__input"
          inputmode="text"
          placeholder="Example: (20 + 22 + 18 + 25 + 15) / 5"
          @input="expression = $event.target.value"
          @keydown.enter.prevent="applyResult"
        />
      </label>

      <div class="quest-calculator__display" :class="{ 'quest-calculator__display--error': errorMessage }">
        <span class="quest-calculator__display-label">Quick Check</span>
        <strong>{{ errorMessage || liveResultLabel }}</strong>
        <p v-if="lastResult" class="quest-calculator__history">
          Last solved: {{ lastExpression }} = {{ lastResult }}
        </p>
      </div>

      <div class="quest-calculator__controls">
        <div class="quest-calculator__keys">
          <div
            v-for="(row, rowIndex) in calculatorKeys"
            :key="rowIndex"
            class="quest-calculator__key-row"
            :class="{ 'quest-calculator__key-row--single': row.length === 1 }"
          >
            <button
              v-for="key in row"
              :key="key.label"
              class="quest-calculator__key"
              type="button"
              @click="appendValue(key.value)"
            >
              {{ key.label }}
            </button>
          </div>
        </div>

        <div class="quest-calculator__actions">
          <button class="button button-secondary" type="button" @click="clearAll">Clear</button>
          <button class="button button-secondary" type="button" @click="deleteLastCharacter">Delete</button>
          <button class="button button-accent" type="button" @click="applyResult">= Solve</button>
        </div>
      </div>

      <p class="text-soft quest-calculator__tip">
        You can use decimals, brackets, and the four basic operations here.
      </p>
    </div>
  </section>
</template>

<style scoped>
.quest-calculator {
  display: grid;
  gap: 1rem;
  width: 100%;
  max-width: 32rem;
  margin-inline: auto;
  padding: 1rem 1.05rem;
  border-radius: 28px;
  border: 1px solid rgba(135, 76, 98, 0.1);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 34%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.78)),
    rgba(255, 255, 255, 0.72);
  box-shadow: 0 16px 28px rgba(89, 122, 116, 0.08);
}

.quest-calculator__header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
  text-align: center;
}

.quest-calculator__intro {
  align-items: center;
  text-align: center;
  width: 100%;
}

.quest-calculator__toggle {
  align-self: center;
}

.quest-calculator__panel {
  display: grid;
  gap: 1rem;
  width: 100%;
  justify-items: center;
}

.quest-calculator__panel .field-group {
  width: 100%;
  max-width: 28rem;
}

.quest-calculator__input {
  min-height: 54px;
  font-family: var(--font-heading);
  font-size: 1rem;
}

.quest-calculator__display {
  display: grid;
  gap: 0.45rem;
  padding: 1rem;
  border-radius: 22px;
  border: 1px solid rgba(135, 76, 98, 0.1);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(255, 248, 229, 0.82)),
    rgba(255, 255, 255, 0.76);
}

.quest-calculator__display--error {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(248, 232, 232, 0.86)),
    rgba(255, 255, 255, 0.76);
}

.quest-calculator__display-label {
  color: var(--color-primary);
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-calculator__display strong,
.quest-calculator__history {
  margin: 0;
}

.quest-calculator__display strong {
  font-family: var(--font-heading);
  font-size: 1.18rem;
  line-height: 1.4;
}

.quest-calculator__history {
  color: var(--color-text-soft);
  line-height: 1.6;
}

.quest-calculator__controls {
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(0, 1fr) minmax(190px, 220px);
  width: 100%;
  max-width: 28rem;
  margin-inline: auto;
}

.quest-calculator__keys,
.quest-calculator__actions {
  display: grid;
  gap: 0.75rem;
}

.quest-calculator__key-row {
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.quest-calculator__key-row--single {
  grid-template-columns: 1fr;
}

.quest-calculator__key {
  min-height: 3rem;
  border: 1px solid rgba(135, 76, 98, 0.14);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.82);
  color: var(--color-primary);
  font-family: var(--font-heading);
  font-size: 1rem;
  font-weight: 800;
  transition:
    transform var(--transition-base),
    border-color var(--transition-base),
    background var(--transition-base),
    box-shadow var(--transition-base);
}

.quest-calculator__key:hover {
  transform: translateY(-1px);
  border-color: rgba(135, 76, 98, 0.22);
  background: rgba(242, 211, 136, 0.16);
  box-shadow: 0 12px 22px rgba(89, 122, 116, 0.08);
}

.quest-calculator__actions {
  align-content: start;
}

.quest-calculator__actions .button {
  width: 100%;
}

.quest-calculator__tip {
  margin: 0;
}

@media (max-width: 780px) {
  .quest-calculator__controls {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .quest-calculator {
    padding: 0.95rem;
  }

  .quest-calculator__key-row {
    gap: 0.55rem;
  }

  .quest-calculator__key {
    min-height: 2.75rem;
  }
}
</style>
