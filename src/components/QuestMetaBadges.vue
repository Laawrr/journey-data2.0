<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    default: 'Locked'
  },
  attempts: {
    type: Number,
    default: 0
  },
  progressValue: {
    type: Number,
    default: 0
  },
  tone: {
    type: String,
    default: 'default'
  },
  compact: {
    type: Boolean,
    default: false
  }
})

const badges = computed(() => [
  {
    label: 'Status',
    value: props.status
  },
  {
    label: 'Attempts',
    value: `${props.attempts} attempt${props.attempts === 1 ? '' : 's'}`
  },
  {
    label: 'Progress',
    value: `${Math.round(props.progressValue)}%`
  }
])
</script>

<template>
  <div
    class="quest-meta-badges"
    :class="{
      'quest-meta-badges--compact': compact,
      'quest-meta-badges--ending': tone === 'ending'
    }"
  >
    <article v-for="badge in badges" :key="badge.label" class="quest-meta-badge">
      <span class="quest-meta-badge__label">{{ badge.label }}</span>
      <strong>{{ badge.value }}</strong>
    </article>
  </div>
</template>

<style scoped>
.quest-meta-badges {
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
}

.quest-meta-badge {
  display: grid;
  gap: 0.18rem;
  min-width: 0;
  padding: 0.8rem 0.95rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(247, 251, 250, 0.82)),
    rgba(242, 211, 136, 0.1);
  box-shadow: 0 14px 26px rgba(89, 122, 116, 0.08);
  text-align: center;
}

.quest-meta-badge__label {
  color: var(--color-text-soft);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-meta-badge strong {
  color: var(--color-primary);
  font-size: 0.96rem;
  line-height: 1.2;
}

.quest-meta-badges--compact {
  gap: 0.6rem;
}

.quest-meta-badges--compact .quest-meta-badge {
  padding: 0.72rem 0.85rem;
}

.quest-meta-badges--compact .quest-meta-badge strong {
  font-size: 0.9rem;
}

.quest-meta-badges--ending .quest-meta-badge {
  border-color: rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.12);
}

.quest-meta-badges--ending .quest-meta-badge__label,
.quest-meta-badges--ending .quest-meta-badge strong {
  color: #fff7fb;
}

@media (max-width: 640px) {
  .quest-meta-badges {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
