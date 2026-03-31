<script setup>
defineProps({
  title: {
    type: String,
    required: true
  },
  value: {
    type: [String, Number],
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  tone: {
    type: String,
    default: 'default'
  }
})
</script>

<template>
  <article class="admin-stat-card" :class="`admin-stat-card--${tone}`">
    <span class="eyebrow">{{ title }}</span>
    <strong class="admin-stat-card__value">{{ value }}</strong>
    <p v-if="description" class="text-soft">{{ description }}</p>
  </article>
</template>

<style scoped>
.admin-stat-card {
  display: grid;
  gap: 0.8rem;
  padding: 1.2rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.8)),
    rgba(255, 255, 255, 0.76);
  box-shadow: 0 12px 24px rgba(89, 122, 116, 0.08);
}

.admin-stat-card--accent {
  background:
    linear-gradient(180deg, rgba(255, 248, 229, 0.96), rgba(242, 211, 136, 0.24)),
    rgba(255, 255, 255, 0.78);
}

.admin-stat-card--secondary {
  background:
    linear-gradient(180deg, rgba(231, 246, 242, 0.96), rgba(167, 210, 203, 0.24)),
    rgba(255, 255, 255, 0.78);
}

.admin-stat-card__value {
  color: var(--color-primary);
  font-family: var(--font-heading);
  font-size: clamp(1.8rem, 3vw, 2.6rem);
  line-height: 1;
}
</style>
