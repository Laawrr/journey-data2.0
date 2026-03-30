<script setup>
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
</script>

<template>
  <div class="progress-wrapper">
    <div class="progress-head">
      <span>{{ label }}</span>
      <strong>{{ Math.round(value) }}%</strong>
    </div>
    <div class="progress-track">
      <span class="progress-fill" :style="{ width: `${value}%` }"></span>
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

