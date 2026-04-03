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
  gap: 0.36rem;
  max-width: min(42rem, 100%);
  padding: 0.62rem 0.78rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background: rgba(255, 255, 255, 0.75);
  box-shadow: 0 10px 24px rgba(89, 122, 116, 0.08);
  box-sizing: border-box;
}

.dialogue-panel--player {
  background: rgba(167, 210, 203, 0.35);
}

.dialogue-panel header {
  color: var(--color-primary);
  font-weight: 800;
  font-size: clamp(0.88rem, 2.1vw, 0.94rem);
  line-height: 1.2;
}

.dialogue-panel p {
  margin: 0;
  line-height: 1.58;
  font-size: clamp(0.88rem, 2.1vw, 0.94rem);
}
</style>
