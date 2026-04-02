<script setup>
defineProps({
  item: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <article class="dialogue-panel" :class="{ 'dialogue-panel--player': item.speaker === 'You' }">
    <header>{{ item.speaker }}</header>
    <p>{{ item.text }}</p>
  </article>
</template>

<style scoped>
.dialogue-panel {
  display: grid;
  gap: 0.55rem;
  padding: 1rem 1.1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background: rgba(255, 255, 255, 0.75);
  box-shadow: 0 10px 24px rgba(89, 122, 116, 0.08);
}

.dialogue-panel--player {
  background: rgba(167, 210, 203, 0.35);
}

.dialogue-panel header {
  color: var(--color-primary);
  font-weight: 800;
  font-size: 1.02rem;
  line-height: 1.15;
}

.dialogue-panel p {
  margin: 0;
  line-height: 1.65;
  font-size: 1.02rem;
}
</style>
