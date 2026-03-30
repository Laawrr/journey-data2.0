<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

function formatDate(value) {
  if (!value) {
    return 'No activity yet'
  }

  return new Date(value).toLocaleString()
}

const props = defineProps({
  students: {
    type: Array,
    default: () => []
  },
  busyStudentId: {
    type: String,
    default: ''
  }
})

const emit = defineEmits([
  'view-detail',
  'edit-student',
  'toggle-status',
  'delete-student',
  'print-report',
  'open-certificate'
])

const openMenuId = ref('')

function isBusy(student) {
  return props.busyStudentId === student.userId
}

function toggleMenu(studentId) {
  openMenuId.value = openMenuId.value === studentId ? '' : studentId
}

function closeMenu() {
  openMenuId.value = ''
}

function runAction(eventName, student) {
  closeMenu()
  emit(eventName, student)
}

function handleWindowClick(event) {
  const target = event.target instanceof Element ? event.target : null

  if (!target || !target.closest('.student-table__menu')) {
    closeMenu()
  }
}

onMounted(() => {
  window.addEventListener('click', handleWindowClick)
})

onBeforeUnmount(() => {
  window.removeEventListener('click', handleWindowClick)
})
</script>

<template>
  <div class="page-card student-table">
    <div class="student-table__cards">
      <article v-for="student in students" :key="student.userId" class="student-table__card">
        <div class="student-table__card-top">
          <div class="stack-sm">
            <h3 class="heading-sm">{{ student.fullName }}</h3>
            <p class="text-soft">@{{ student.username || 'not-set' }}</p>
            <p class="text-soft">{{ student.email }}</p>
          </div>
          <div class="student-table__menu">
            <button class="student-table__menu-trigger" type="button" @click.stop="toggleMenu(student.userId)">
              <span />
              <span />
              <span />
            </button>

            <div v-if="openMenuId === student.userId" class="student-table__menu-panel">
              <button class="student-table__menu-item" type="button" :disabled="isBusy(student)" @click="runAction('view-detail', student)">
                View
              </button>
              <button class="student-table__menu-item" type="button" :disabled="isBusy(student)" @click="runAction('edit-student', student)">
                Edit
              </button>
              <button class="student-table__menu-item" type="button" :disabled="isBusy(student)" @click="runAction('toggle-status', student)">
                {{ student.accountStatus === 'BANNED' ? 'Unban' : 'Ban' }}
              </button>
              <button class="student-table__menu-item" type="button" :disabled="isBusy(student)" @click="runAction('print-report', student)">
                Report
              </button>
              <button
                class="student-table__menu-item"
                type="button"
                :disabled="!student.readyForCertificate || isBusy(student)"
                @click="runAction('open-certificate', student)"
              >
                Certificate
              </button>
              <button class="student-table__menu-item student-table__menu-item--danger" type="button" :disabled="isBusy(student)" @click="runAction('delete-student', student)">
                Delete
              </button>
            </div>
          </div>
        </div>

        <div class="student-table__card-grid">
          <p>
            <strong>Account:</strong>
            <span
              class="student-table__account"
              :class="{ 'student-table__account--banned': student.accountStatus === 'BANNED' }"
            >
              {{ student.accountStatus }}
            </span>
          </p>
          <p><strong>Section:</strong> {{ student.section }}</p>
          <p><strong>Quest:</strong> {{ student.currentQuestLabel }}</p>
          <p><strong>Journey:</strong> {{ student.overallStatus }}</p>
          <p><strong>Score:</strong> {{ student.totalScore }}</p>
          <p><strong>Passed:</strong> {{ student.passed ? 'Yes' : 'No' }}</p>
          <p><strong>Updated:</strong> {{ formatDate(student.lastUpdated) }}</p>
        </div>
      </article>

      <article v-if="!students.length" class="student-table__empty-card">
        <p class="text-soft">No student records match the current filters.</p>
      </article>
    </div>

    <div class="student-table__scroll">
      <table>
        <thead>
          <tr>
            <th>Full Name</th>
            <th>Username</th>
            <th>Email</th>
            <th>Section</th>
            <th>Account</th>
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
            <td>{{ student.username || 'Not set' }}</td>
            <td>{{ student.email }}</td>
            <td>{{ student.section }}</td>
            <td>
              <span
                class="student-table__account"
                :class="{ 'student-table__account--banned': student.accountStatus === 'BANNED' }"
              >
                {{ student.accountStatus }}
              </span>
            </td>
            <td>{{ student.currentQuestLabel }}</td>
            <td>
              <span class="student-table__status">{{ student.overallStatus }}</span>
            </td>
            <td>{{ student.totalScore }}</td>
            <td>{{ student.passed ? 'Yes' : 'No' }}</td>
            <td>{{ formatDate(student.lastUpdated) }}</td>
            <td>
              <div class="student-table__menu">
                <button class="student-table__menu-trigger" type="button" @click.stop="toggleMenu(student.userId)">
                  <span />
                  <span />
                  <span />
                </button>

                <div v-if="openMenuId === student.userId" class="student-table__menu-panel student-table__menu-panel--table">
                  <button class="student-table__menu-item" type="button" :disabled="isBusy(student)" @click="runAction('view-detail', student)">
                    View
                  </button>
                  <button class="student-table__menu-item" type="button" :disabled="isBusy(student)" @click="runAction('edit-student', student)">
                    Edit
                  </button>
                  <button class="student-table__menu-item" type="button" :disabled="isBusy(student)" @click="runAction('toggle-status', student)">
                    {{ student.accountStatus === 'BANNED' ? 'Unban' : 'Ban' }}
                  </button>
                  <button class="student-table__menu-item" type="button" :disabled="isBusy(student)" @click="runAction('print-report', student)">
                    Report
                  </button>
                  <button
                    class="student-table__menu-item"
                    type="button"
                    :disabled="!student.readyForCertificate || isBusy(student)"
                    @click="runAction('open-certificate', student)"
                  >
                    Certificate
                  </button>
                  <button class="student-table__menu-item student-table__menu-item--danger" type="button" :disabled="isBusy(student)" @click="runAction('delete-student', student)">
                    Delete
                  </button>
                </div>
              </div>
            </td>
          </tr>
          <tr v-if="!students.length">
            <td colspan="11" class="student-table__empty">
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

.student-table__cards {
  display: none;
  gap: 1rem;
}

.student-table__card {
  display: grid;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid rgba(135, 76, 98, 0.08);
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.74);
}

.student-table__card-top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
}

.student-table__card-grid {
  display: grid;
  gap: 0.65rem;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  color: var(--color-text-soft);
}

.student-table__card-grid p {
  margin: 0;
}

.student-table__empty-card {
  padding: 1rem;
  border: 1px dashed rgba(135, 76, 98, 0.16);
  border-radius: var(--radius-lg);
}

.student-table__scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1140px;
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

.student-table__account {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  background: rgba(167, 210, 203, 0.22);
  color: #2f5b53;
  font-weight: 800;
}

.student-table__account--banned {
  background: rgba(181, 84, 84, 0.14);
  color: #8f2436;
}

.student-table__menu {
  position: relative;
  display: inline-flex;
}

.student-table__menu-trigger {
  display: inline-grid;
  gap: 0.22rem;
  padding: 0.7rem;
  border: 1px solid rgba(135, 76, 98, 0.14);
  border-radius: 0.95rem;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 10px 18px rgba(89, 122, 116, 0.08);
}

.student-table__menu-trigger span {
  display: block;
  width: 1rem;
  height: 2px;
  border-radius: 999px;
  background: var(--color-primary);
}

.student-table__menu-panel {
  position: absolute;
  top: calc(100% + 0.4rem);
  right: 0;
  z-index: 3;
  min-width: 180px;
  display: grid;
  gap: 0.25rem;
  padding: 0.45rem;
  border: 1px solid rgba(135, 76, 98, 0.12);
  border-radius: 1rem;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 0 18px 36px rgba(48, 76, 71, 0.14);
}

.student-table__menu-panel--table {
  right: 0;
}

.student-table__menu-item {
  width: 100%;
  padding: 0.7rem 0.85rem;
  border: 0;
  border-radius: 0.8rem;
  background: transparent;
  color: var(--color-text);
  font-weight: 700;
  text-align: left;
}

.student-table__menu-item:hover:not(:disabled) {
  background: rgba(167, 210, 203, 0.16);
}

.student-table__menu-item--danger {
  color: #8f2436;
}

.student-table__empty {
  text-align: center;
  color: var(--color-text-soft);
}

@media (max-width: 960px) {
  .student-table__cards {
    display: grid;
  }

  .student-table__scroll {
    display: none;
  }
}
</style>
