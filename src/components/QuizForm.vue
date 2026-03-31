<script setup>
const props = defineProps({
  fields: {
    type: Array,
    default: () => []
  },
  modelValue: {
    type: Object,
    default: () => ({})
  },
  disabled: {
    type: Boolean,
    default: false
  },
  submitLabel: {
    type: String,
    default: 'Submit'
  }
})

const emit = defineEmits(['update:modelValue', 'submit'])

function updateField(key, value) {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value
  })
}
</script>

<template>
  <form class="quiz-form stack-md" @submit.prevent="emit('submit')">
    <TransitionGroup name="quiz-field" tag="div" class="quiz-form__fields">
      <div v-for="field in fields" :key="field.key" class="field-group quiz-field">
        <span class="field-label">{{ field.label }}</span>

        <div v-if="field.type === 'radio'" class="stack-sm">
          <label
            v-for="option in field.options"
            :key="option"
            class="quiz-option"
            :class="{ 'quiz-option--selected': modelValue[field.key] === option }"
          >
            <input
              :checked="modelValue[field.key] === option"
              :disabled="disabled"
              type="radio"
              :name="field.key"
              :value="option"
              @change="updateField(field.key, option)"
            />
            <span class="quiz-option__indicator" aria-hidden="true"></span>
            <span>{{ option }}</span>
          </label>
        </div>

        <textarea
          v-else-if="field.type === 'textarea'"
          class="field-textarea"
          :disabled="disabled"
          :placeholder="field.placeholder || ''"
          :value="modelValue[field.key] || ''"
          @input="updateField(field.key, $event.target.value)"
        ></textarea>

        <input
          v-else
          class="field-input"
          :disabled="disabled"
          :placeholder="field.placeholder || ''"
          :value="modelValue[field.key] || ''"
          @input="updateField(field.key, $event.target.value)"
        />
      </div>
    </TransitionGroup>

    <button class="button button-primary" type="submit" :disabled="disabled">
      {{ submitLabel }}
    </button>
  </form>
</template>

<style scoped>
.quiz-form__fields {
  display: grid;
  gap: 1rem;
}

.quiz-field {
  padding: 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.84), rgba(247, 251, 250, 0.74)),
    rgba(255, 255, 255, 0.56);
  box-shadow: 0 10px 24px rgba(89, 122, 116, 0.06);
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

.quiz-field-enter-active,
.quiz-field-leave-active {
  transition:
    opacity 220ms ease,
    transform 220ms ease;
}

.quiz-field-enter-from,
.quiz-field-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 640px) {
  .quiz-field {
    padding: 0.9rem;
  }
}
</style>
