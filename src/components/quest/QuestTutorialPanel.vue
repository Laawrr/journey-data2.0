<script setup>
defineProps({
  tutorial: {
    type: Object,
    default: null
  }
})
</script>

<template>
  <article class="quest-tutorial">
    <span class="eyebrow">{{ tutorial?.eyebrow || 'Tutorial' }}</span>
    <h3 class="heading-sm">{{ tutorial?.title || 'Quest guide' }}</h3>
    <p v-if="tutorial?.description" class="text-soft">{{ tutorial.description }}</p>

    <ol v-if="tutorial?.steps?.length" class="quest-tutorial__steps">
      <li v-for="step in tutorial.steps" :key="step">{{ step }}</li>
    </ol>
  </article>
</template>

<style scoped>
.quest-tutorial {
  display: grid;
  gap: 0.9rem;
  min-width: 0;
  padding: 1.1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.42);
  background:
    radial-gradient(circle at top right, rgba(167, 210, 203, 0.2), transparent 34%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.58), rgba(247, 251, 250, 0.38)),
    rgba(255, 255, 255, 0.14);
  box-shadow: 0 14px 30px rgba(89, 122, 116, 0.08);
  backdrop-filter: blur(16px) saturate(135%);
  -webkit-backdrop-filter: blur(16px) saturate(135%);
}

.quest-tutorial h3,
.quest-tutorial p {
  margin: 0;
}

.quest-tutorial__steps {
  margin: 0;
  padding-left: 1.15rem;
  display: grid;
  gap: 0.65rem;
  color: var(--color-text);
  line-height: 1.7;
}
</style>
