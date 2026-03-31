<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: {
    type: Number,
    default: 0
  },
  label: {
    type: String,
    default: 'Progress'
  }
})

const normalizedValue = computed(() => {
  const parsedValue = Number(props.value || 0)

  if (!Number.isFinite(parsedValue)) {
    return 0
  }

  return Math.min(100, Math.max(0, parsedValue))
})
</script>

<template>
  <div class="progress-wrapper">
    <div class="progress-head">
      <span>{{ label }}</span>
      <strong>{{ Math.round(normalizedValue) }}%</strong>
    </div>
    <div class="progress-track">
      <span class="progress-fill" :style="{ width: `${normalizedValue}%` }"></span>
    </div>
  </div>
</template>

<style scoped>
.progress-wrapper {
  display: grid;
  gap: 0.45rem;
}

.progress-head {
  display: flex;
  justify-content: space-between;
  gap: 0.8rem;
  font-size: 0.9rem;
  color: var(--color-text-soft);
}

.progress-track {
  overflow: hidden;
  height: 12px;
  border-radius: 999px;
  background: rgba(167, 210, 203, 0.35);
}

.progress-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--color-primary), var(--color-accent));
  transition: width var(--transition-base);
}
</style>
