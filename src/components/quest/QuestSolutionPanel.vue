<script setup>
defineProps({
  solution: {
    type: Object,
    default: null
  }
})
</script>

<template>
  <article class="quest-solution">
    <span class="eyebrow">{{ solution?.eyebrow || 'Solution' }}</span>
    <h3 class="heading-sm">{{ solution?.title || 'Solution guide' }}</h3>
    <p v-if="solution?.description" class="text-soft">{{ solution.description }}</p>

    <div v-if="solution?.sections?.length" class="quest-solution__sections">
      <section v-for="section in solution.sections" :key="section.title" class="quest-solution__section">
        <p class="quest-solution__section-title">{{ section.title }}</p>
        <ul class="quest-solution__list">
          <li v-for="line in section.lines" :key="line">{{ line }}</li>
        </ul>
      </section>
    </div>
  </article>
</template>

<style scoped>
.quest-solution {
  display: grid;
  gap: 0.9rem;
}

.quest-solution h3,
.quest-solution p {
  margin: 0;
}

.quest-solution__sections {
  display: grid;
  gap: 0.95rem;
}

.quest-solution__section {
  display: grid;
  gap: 0.55rem;
  padding: 0.95rem 1rem;
  border-radius: calc(var(--radius-lg) - 8px);
  border: 1px solid rgba(242, 211, 136, 0.5);
  background: rgba(255, 255, 255, 0.46);
}

.quest-solution__section-title {
  color: var(--color-primary);
  font-size: 0.82rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-solution__list {
  margin: 0;
  padding-left: 1.1rem;
  display: grid;
  gap: 0.45rem;
  line-height: 1.65;
  color: var(--color-text);
}
</style>
