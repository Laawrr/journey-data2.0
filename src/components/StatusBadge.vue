<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    default: 'Locked'
  }
})

const normalizedStatus = computed(() =>
  String(props.status || '')
    .trim()
    .toLowerCase()
    .replace(/_/g, ' ')
)

const displayLabel = computed(() =>
  String(props.status || '')
    .trim()
    .replace(/_/g, ' ')
)

const badgeClass = computed(() => {
  return {
    'status-badge--locked': ['locked', 'not started'].includes(normalizedStatus.value),
    'status-badge--unlocked': normalizedStatus.value === 'unlocked',
    'status-badge--progress': normalizedStatus.value === 'in progress',
    'status-badge--completed': ['completed', 'passed'].includes(normalizedStatus.value)
  }
})
</script>

<template>
  <span class="status-badge" :class="badgeClass">{{ displayLabel }}</span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.status-badge--locked {
  background: rgba(88, 114, 109, 0.12);
  color: var(--color-text-soft);
}

.status-badge--unlocked {
  background: rgba(167, 210, 203, 0.5);
  color: #2f5b53;
}

.status-badge--progress {
  background: rgba(242, 211, 136, 0.55);
  color: #6b4e13;
}

.status-badge--completed {
  background: rgba(79, 138, 120, 0.14);
  color: var(--color-success);
}
</style>
