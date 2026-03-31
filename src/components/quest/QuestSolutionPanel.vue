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
    <div class="quest-solution__intro">
      <span class="eyebrow">{{ solution?.eyebrow || 'Solution' }}</span>
      <h3 class="heading-sm">{{ solution?.title || 'Solution guide' }}</h3>
      <p v-if="solution?.description" class="text-soft">{{ solution.description }}</p>
    </div>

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
  gap: 1rem;
}

.quest-solution h3,
.quest-solution p {
  margin: 0;
}

.quest-solution__intro {
  display: grid;
  gap: 0.45rem;
}

.quest-solution__sections {
  display: grid;
  gap: 0.95rem;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  align-items: start;
}

.quest-solution__section {
  display: grid;
  gap: 0.7rem;
  min-width: 0;
  padding: 1rem 1.05rem;
  border-radius: calc(var(--radius-lg) - 8px);
  border: 1px solid rgba(242, 211, 136, 0.42);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.82), rgba(255, 248, 227, 0.52)),
    rgba(255, 255, 255, 0.46);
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
  min-width: 0;
}

@media (max-width: 680px) {
  .quest-solution__sections {
    grid-template-columns: 1fr;
  }
}
</style>
