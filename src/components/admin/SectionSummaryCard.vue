<script setup>
defineProps({
  item: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <article class="page-card section-summary-card">
    <span class="eyebrow">{{ item.section }}</span>
    <div class="section-summary-card__grid">
      <p><strong>Total Students:</strong> {{ item.totalStudents }}</p>
      <p><strong>Passed:</strong> {{ item.passedStudents }}</p>
      <p><strong>In Progress:</strong> {{ item.inProgressStudents }}</p>
      <p><strong>Average Score:</strong> {{ item.averageScore }}</p>
      <p><strong>Certificate Ready:</strong> {{ item.certificateReady }}</p>
    </div>
  </article>
</template>

<style scoped>
.section-summary-card {
  display: grid;
  gap: 1rem;
  padding: 1.1rem;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.82)),
    rgba(255, 255, 255, 0.76);
}

.section-summary-card__grid {
  display: grid;
  gap: 0.45rem;
}

.section-summary-card__grid p {
  margin: 0;
  color: var(--color-text-soft);
}
</style>
