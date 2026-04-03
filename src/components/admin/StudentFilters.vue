<script setup>
const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update:modelValue'])

function updateSearch(value) {
  emit('update:modelValue', {
    ...props.modelValue,
    search: value
  })
}
</script>

<template>
  <section class="student-filters" aria-label="Search students">
    <label class="student-filters__field">
      <span class="student-filters__label">Search students</span>
      <div class="student-filters__input-wrap">
        <span class="student-filters__icon" aria-hidden="true" />
        <input
          :value="modelValue.search"
          class="field-input student-filters__input"
          type="search"
          autocomplete="off"
          placeholder="Name, username, email, or section"
          @input="updateSearch($event.target.value)"
        />
      </div>
    </label>
  </section>
</template>

<style scoped>
.student-filters {
  padding: 0;
  border: none;
  background: transparent;
}

.student-filters__field {
  display: grid;
  gap: 0.35rem;
  margin: 0;
  max-width: min(520px, 100%);
}

.student-filters__label {
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-soft);
}

.student-filters__input-wrap {
  position: relative;
}

.student-filters__icon {
  position: absolute;
  top: 50%;
  left: 1rem;
  transform: translateY(-50%);
  width: 1rem;
  height: 1rem;
  pointer-events: none;
  color: transparent;
}

.student-filters__icon::before,
.student-filters__icon::after {
  content: '';
  position: absolute;
  display: block;
}

.student-filters__icon::before {
  inset: 0.05rem auto auto 0;
  width: 0.72rem;
  height: 0.72rem;
  border: 2px solid rgba(88, 114, 109, 0.72);
  border-radius: 50%;
}

.student-filters__icon::after {
  right: 0.02rem;
  bottom: 0.02rem;
  width: 0.42rem;
  height: 2px;
  border-radius: 999px;
  background: rgba(88, 114, 109, 0.72);
  transform: rotate(45deg);
  transform-origin: right center;
}

.student-filters__input {
  min-height: 48px;
  padding-left: 2.75rem;
  border-radius: 999px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 12px 24px rgba(89, 122, 116, 0.06);
}

.student-filters__input:focus {
  outline: 2px solid rgba(135, 76, 98, 0.2);
  outline-offset: 1px;
}
</style>
