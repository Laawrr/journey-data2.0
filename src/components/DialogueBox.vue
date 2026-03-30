<script setup>
defineProps({
  speaker: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  }
})
</script>

<template>
  <article class="dialogue-box" :class="{ 'dialogue-box--player': speaker === 'You' }">
    <header>{{ speaker }}</header>
    <p>{{ text }}</p>
  </article>
</template>

<style scoped>
.dialogue-box {
  display: grid;
  gap: 0.55rem;
  padding: 1rem 1.1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 10px 24px rgba(89, 122, 116, 0.08);
}

.dialogue-box--player {
  background: rgba(167, 210, 203, 0.35);
}

.dialogue-box header {
  color: var(--color-primary);
  font-weight: 800;
}

.dialogue-box p {
  margin: 0;
  line-height: 1.65;
}
</style>

