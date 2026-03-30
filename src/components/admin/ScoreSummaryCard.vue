<script setup>
defineProps({
  scores: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <article class="page-card score-summary-card">
    <span class="eyebrow">Score Summary</span>
    <div class="score-summary-card__grid">
      <div>
        <strong>Quest 1</strong>
        <p>{{ scores.quest1Score }}</p>
      </div>
      <div>
        <strong>Quest 2</strong>
        <p>{{ scores.quest2Score }}</p>
      </div>
      <div>
        <strong>Quest 4</strong>
        <p>{{ scores.quest4Score }}</p>
      </div>
      <div>
        <strong>Quest 5</strong>
        <p>{{ scores.quest5Score }}</p>
      </div>
      <div>
        <strong>Total Score</strong>
        <p>{{ scores.totalScore }}</p>
      </div>
      <div>
        <strong>Passed</strong>
        <p>{{ scores.passed ? 'Yes' : 'No' }}</p>
      </div>
    </div>
  </article>
</template>

<style scoped>
.score-summary-card {
  display: grid;
  gap: 1rem;
  padding: 1.2rem;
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
