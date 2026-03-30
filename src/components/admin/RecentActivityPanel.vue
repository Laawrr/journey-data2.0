<script setup>
function formatDate(value) {
  if (!value) {
    return 'No timestamp'
  }

  return new Date(value).toLocaleString()
}

defineProps({
  activities: {
    type: Array,
    default: () => []
  }
})
</script>

<template>
  <section class="page-card recent-activity-panel">
    <div class="stack-sm">
      <span class="eyebrow">Recent Activity</span>
      <h2 class="heading-sm">Latest learner movement</h2>
    </div>

    <div class="recent-activity-panel__list">
      <article v-for="activity in activities" :key="`${activity.studentId}-${activity.createdAt}`">
        <strong>{{ activity.fullName }}</strong>
        <p>{{ activity.action }}</p>
        <small>{{ activity.section }} | {{ formatDate(activity.createdAt) }}</small>
      </article>

      <p v-if="!activities.length" class="text-soft">No recent activity available yet.</p>
    </div>
  </section>
</template>

<style scoped>
.recent-activity-panel {
  display: grid;
  gap: 1rem;
  padding: 1.2rem;
}

.recent-activity-panel__list {
  display: grid;
  gap: 0.9rem;
}

.recent-activity-panel__list article {
  padding: 0.9rem 1rem;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.68);
  border: 1px solid rgba(135, 76, 98, 0.08);
}

.recent-activity-panel__list p,
.recent-activity-panel__list small {
  margin: 0.3rem 0 0;
  color: var(--color-text-soft);
}
</style>
