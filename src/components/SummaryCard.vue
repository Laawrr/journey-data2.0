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
  position: relative;
  min-width: 0;
  overflow: hidden;
  display: grid;
  gap: 0.9rem;
  padding: 1.2rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--summary-card-border, rgba(255, 255, 255, 0.46));
  background:
    linear-gradient(
      180deg,
      var(--summary-card-start, rgba(255, 255, 255, 0.54)),
      var(--summary-card-end, rgba(247, 251, 250, 0.4))
    ),
    var(--summary-card-base, rgba(255, 255, 255, 0.16));
  box-shadow:
    0 14px 30px rgba(89, 122, 116, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.44);
  backdrop-filter: blur(16px) saturate(135%);
  -webkit-backdrop-filter: blur(16px) saturate(135%);
}

.summary-card--secondary {
  background:
    linear-gradient(
      180deg,
      var(--summary-card-secondary-start, rgba(208, 236, 231, 0.5)),
      var(--summary-card-secondary-end, rgba(167, 210, 203, 0.24))
    ),
    var(--summary-card-secondary-base, rgba(255, 255, 255, 0.16));
}

.summary-card--accent {
  background:
    linear-gradient(
      180deg,
      var(--summary-card-accent-start, rgba(255, 246, 219, 0.56)),
      var(--summary-card-accent-end, rgba(242, 211, 136, 0.24))
    ),
    var(--summary-card-accent-base, rgba(255, 255, 255, 0.16));
}

.summary-card__content {
  display: grid;
  gap: 0.55rem;
}
</style>
