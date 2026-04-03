<script setup>
import { computed } from 'vue'

const props = defineProps({
  scores: {
    type: Object,
    required: true
  }
})

const questScores = computed(() =>
  [
    {
      label: 'Quest 1',
      value: props.scores.quest1Score
    },
    {
      label: 'Quest 2',
      value: props.scores.quest2Score
    },
    {
      label: 'Quest 4',
      value: props.scores.quest4Score
    },
    {
      label: 'Quest 5',
      value: props.scores.quest6Score
    },
    {
      label: 'Quest 6',
      value: props.scores.quest5Score
    }
  ].filter((item) => item.value !== undefined)
)
</script>

<template>
  <article class="page-card score-summary-card">
    <span class="eyebrow">Score Summary</span>
    <div class="score-summary-card__grid">
      <div v-for="item in questScores" :key="item.label">
        <strong>{{ item.label }}</strong>
        <p>{{ item.value }}</p>
      </div>
      <div>
        <strong>Total Score</strong>
        <p>{{ props.scores.totalScore }}</p>
      </div>
      <div>
        <strong>Passed</strong>
        <p>{{ props.scores.passed ? 'Yes' : 'No' }}</p>
      </div>
    </div>
  </article>
</template>

<style scoped>
.score-summary-card {
  display: grid;
  gap: 1rem;
  padding: 1.2rem;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.82)),
    rgba(255, 255, 255, 0.76);
}

.score-summary-card__grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
}

.score-summary-card__grid strong {
  display: block;
  color: var(--color-primary);
}

.score-summary-card__grid p {
  margin: 0.35rem 0 0;
  color: var(--color-text-soft);
  font-weight: 800;
}
</style>
