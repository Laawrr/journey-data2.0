<script setup>
function formatDate(value) {
  if (!value) {
    return 'No activity yet'
  }

  return new Date(value).toLocaleDateString()
}

defineProps({
  entries: {
    type: Array,
    default: () => []
  }
})
</script>

<template>
  <div class="page-card leaderboard-table">
    <div class="leaderboard-table__scroll data-table-shell">
      <div class="data-table-scroll">
      <table class="data-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Student Name</th>
            <th>Section</th>
            <th>Total Score</th>
            <th>Passed</th>
            <th>Current Quest</th>
            <th>Last Updated</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in entries" :key="entry.userId">
            <td>{{ entry.rank }}</td>
            <td>{{ entry.fullName }}</td>
            <td>{{ entry.section }}</td>
            <td>{{ entry.totalScore }}</td>
            <td>{{ entry.passed ? 'Yes' : 'No' }}</td>
            <td>{{ entry.currentQuestLabel }}</td>
            <td>{{ formatDate(entry.lastUpdated) }}</td>
          </tr>
          <tr v-if="!entries.length">
            <td colspan="7" class="data-table__empty">No leaderboard entries available.</td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.leaderboard-table {
  padding: 1rem;
  overflow: hidden;
}

.leaderboard-table__scroll {
  min-width: 0;
}
</style>
