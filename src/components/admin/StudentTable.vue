<script setup>
function formatDate(value) {
  if (!value) {
    return 'No activity yet'
  }

  return new Date(value).toLocaleString()
}

defineProps({
  students: {
    type: Array,
    default: () => []
  }
})

defineEmits(['view-detail', 'print-report', 'open-certificate'])
</script>

<template>
  <div class="page-card student-table">
    <div class="student-table__scroll">
      <table>
        <thead>
          <tr>
            <th>Full Name</th>
            <th>Email</th>
            <th>Section</th>
            <th>Current Quest</th>
            <th>Status</th>
            <th>Total Score</th>
            <th>Passed</th>
            <th>Last Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="student in students" :key="student.userId">
            <td>{{ student.fullName }}</td>
            <td>{{ student.email }}</td>
            <td>{{ student.section }}</td>
            <td>{{ student.currentQuestLabel }}</td>
            <td>
              <span class="student-table__status">{{ student.overallStatus }}</span>
            </td>
            <td>{{ student.totalScore }}</td>
            <td>{{ student.passed ? 'Yes' : 'No' }}</td>
            <td>{{ formatDate(student.lastUpdated) }}</td>
            <td class="student-table__actions">
              <button class="button button-ghost" type="button" @click="$emit('view-detail', student)">
                View
              </button>
              <button class="button button-secondary" type="button" @click="$emit('print-report', student)">
                Report
              </button>
              <button
                class="button button-accent"
                type="button"
                :disabled="!student.readyForCertificate"
                @click="$emit('open-certificate', student)"
              >
                Certificate
              </button>
            </td>
          </tr>
          <tr v-if="!students.length">
            <td colspan="9" class="student-table__empty">
              No student records match the current filters.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.student-table {
  padding: 1rem;
  overflow: hidden;
}

.student-table__scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 980px;
}

th,
td {
  padding: 0.85rem;
  border-bottom: 1px solid rgba(135, 76, 98, 0.08);
  text-align: left;
  vertical-align: top;
}

th {
  color: var(--color-primary);
  font-size: 0.82rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.student-table__status {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  background: rgba(167, 210, 203, 0.35);
  font-weight: 800;
}

.student-table__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.student-table__empty {
  text-align: center;
  color: var(--color-text-soft);
}
</style>
