<script setup>
defineProps({
  badge: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close'])
</script>

<template>
  <article class="badge-popup" :class="`badge-popup--${badge.tone || 'default'}`">
    <div class="badge-popup__emblem">{{ badge.emblem }}</div>
    <div class="stack-sm badge-popup__content">
      <span class="eyebrow">Badge Unlocked</span>
      <div>
        <strong>{{ badge.title }}</strong>
        <p>{{ badge.description }}</p>
      </div>
    </div>
    <button class="badge-popup__close" type="button" aria-label="Dismiss badge popup" @click="emit('close')">
      Close
    </button>
  </article>
</template>

<style scoped>
.badge-popup {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 0.9rem;
  align-items: center;
  padding: 1rem 1.05rem;
  border-radius: 24px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(247, 251, 250, 0.92)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.16), transparent 34%);
  box-shadow: 0 18px 36px rgba(41, 33, 38, 0.14);
}

.badge-popup--final {
  border-color: rgba(242, 211, 136, 0.32);
}

.badge-popup__emblem {
  display: inline-grid;
  place-items: center;
  min-width: 60px;
  height: 60px;
  padding: 0.5rem;
  border-radius: 20px;
  background: linear-gradient(180deg, var(--color-primary), #6d3d52);
  color: #fff;
  font-family: var(--font-heading);
  font-size: 0.9rem;
  font-weight: 900;
  text-align: center;
}

.badge-popup--final .badge-popup__emblem {
  background: linear-gradient(180deg, var(--color-accent), #dfbc5f);
  color: #5b4311;
}

.badge-popup__content strong {
  display: block;
  color: var(--color-primary);
  font-size: 1rem;
}

.badge-popup__content p {
  margin: 0.28rem 0 0;
  color: var(--color-text-soft);
  line-height: 1.55;
}

.badge-popup__close {
  border: 0;
  background: transparent;
  color: var(--color-text-soft);
  font-weight: 800;
}

@media (max-width: 640px) {
  .badge-popup {
    grid-template-columns: 1fr;
    justify-items: start;
  }

  .badge-popup__close {
    padding: 0;
  }
}
</style>
