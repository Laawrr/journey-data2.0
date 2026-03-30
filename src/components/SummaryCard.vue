<script setup>
defineProps({
  eyebrow: {
    type: String,
    default: ''
  },
  title: {
    type: String,
    default: ''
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
  <article class="summary-card" :class="`summary-card--${tone}`">
    <span v-if="eyebrow" class="eyebrow">{{ eyebrow }}</span>
    <h3 v-if="title" class="heading-sm">{{ title }}</h3>
    <p v-if="description" class="text-soft">{{ description }}</p>
    <div class="summary-card__content">
      <slot />
    </div>
  </article>
</template>

<style scoped>
.summary-card {
  display: grid;
  gap: 0.9rem;
  padding: 1.2rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background: rgba(255, 255, 255, 0.75);
  box-shadow: 0 10px 24px rgba(89, 122, 116, 0.08);
}

.summary-card--secondary {
  background: rgba(167, 210, 203, 0.28);
}

.summary-card--accent {
  background: rgba(242, 211, 136, 0.3);
}

.summary-card__content {
  display: grid;
  gap: 0.55rem;
}
</style>

