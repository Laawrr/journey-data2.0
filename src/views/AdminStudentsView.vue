<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AdminStatCard from '@/components/admin/AdminStatCard.vue'
import StudentFilters from '@/components/admin/StudentFilters.vue'
import StudentTable from '@/components/admin/StudentTable.vue'
import {
  createStudentRecord,
  deleteStudentRecord,
  getAllStudentsData,
  getSectionSummaryData,
  getStudentSubmissionRecordsData,
  setStudentRecordStatus,
  updateStudentRecord
} from '@/services/adminService'
import { exportStudentSubmissionRecordsToExcel } from '@/services/adminReports'
import { QUESTS } from '@/services/questCatalog'
import {
  validateBirthday,
  validateEmail,
  validateName,
  validatePassword,
  validateRequired,
  validateUsername
} from '@/services/validators'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

function createDefaultFilters() {
  return {
    search: '',
    section: '',
    accountStatus: '',
    status: '',
    currentQuest: '',
    passed: '',
    sortBy: 'name',
    sortDirection: 'asc'
  }
}

function createDefaultStudentForm() {
  return {
    userId: '',
    fullName: '',
    username: '',
    email: '',
    birthday: '',
    section: '',
    password: '',
    accountStatus: 'ACTIVE'
  }
}

function createDefaultFormErrors() {
  return {
    fullName: '',
    username: '',
    email: '',
    birthday: '',
    section: '',
    password: '',
    form: ''
  }
}

const filters = reactive(createDefaultFilters())
const students = ref([])
const sections = ref([])
const meta = ref(null)
const isLoading = ref(false)
const error = ref('')
const isSavingStudent = ref(false)
const isExportingSubmissions = ref(false)
const busyStudentId = ref('')
const editorMode = ref('create')
const isStudentModalOpen = ref(false)
const studentForm = reactive(createDefaultStudentForm())
const formErrors = reactive(createDefaultFormErrors())
const actionMessage = ref('')

let filterTimeoutId = 0

const questOptions = computed(() => [
  ...QUESTS.map((quest) => ({
    value: quest.id,
    label: quest.title
  })),
  {
    value: 'summary',
    label: 'Summary'
  }
])

const visiblePassed = computed(() => students.value.filter((student) => student.passed).length)
const visibleInProgress = computed(
  () => students.value.filter((student) => student.overallStatus === 'IN_PROGRESS').length
)
const visibleBanned = computed(
  () => students.value.filter((student) => student.accountStatus === 'BANNED').length
)
const formTitle = computed(() =>
  editorMode.value === 'edit' ? 'Edit student account' : 'Create student account'
)
const formDescription = computed(() =>
  editorMode.value === 'edit'
    ? 'Update learner information, change account status, or reset the password if needed.'
    : 'Add a new learner record with the classroom details a teacher needs right away.'
)
const submitLabel = computed(() =>
  isSavingStudent.value
    ? editorMode.value === 'edit'
      ? 'Saving Changes...'
      : 'Creating Student...'
    : editorMode.value === 'edit'
      ? 'Save Student'
      : 'Create Student'
)

function clearFormFeedback() {
  Object.assign(formErrors, createDefaultFormErrors())
}

function resetStudentForm() {
  editorMode.value = 'create'
  Object.assign(studentForm, createDefaultStudentForm())
  clearFormFeedback()
}

function closeStudentModal() {
  if (isSavingStudent.value) {
    return
  }

  isStudentModalOpen.value = false
  resetStudentForm()
}

function openCreateStudentModal() {
  actionMessage.value = ''
  resetStudentForm()
  isStudentModalOpen.value = true
}

function fillStudentForm(student) {
  editorMode.value = 'edit'
  Object.assign(studentForm, {
    userId: student.userId,
    fullName: student.fullName || '',
    username: student.username || '',
    email: student.email || '',
    birthday: student.birthday || '',
    section: student.section || '',
    password: '',
    accountStatus: student.accountStatus || 'ACTIVE'
  })
  clearFormFeedback()
  actionMessage.value = ''
  isStudentModalOpen.value = true
}

function validateStudentForm() {
  formErrors.fullName = validateName(studentForm.fullName)
  formErrors.username = validateUsername(studentForm.username)
  formErrors.email = validateEmail(studentForm.email)
  formErrors.birthday = validateBirthday(studentForm.birthday)
  formErrors.section = validateRequired(studentForm.section, 'Section / Class')
  formErrors.password =
    editorMode.value === 'create'
      ? validatePassword(studentForm.password)
      : studentForm.password.trim()
        ? validatePassword(studentForm.password)
        : ''
  formErrors.form = ''

  return (
    !formErrors.fullName &&
    !formErrors.username &&
    !formErrors.email &&
    !formErrors.birthday &&
    !formErrors.section &&
    !formErrors.password
  )
}

async function loadSections() {
  try {
    const result = await getSectionSummaryData(authStore.user)
    sections.value = (result.data || []).map((item) => item.section)
  } catch (loadError) {
    sections.value = []
  }
}

async function loadStudents() {
  isLoading.value = true
  error.value = ''

  try {
    const result = await getAllStudentsData(authStore.user, { ...filters })
    students.value = result.data || []
    meta.value = result.meta
  } catch (loadError) {
    error.value = loadError.message || 'Unable to load student records.'
  } finally {
    isLoading.value = false
  }
}

async function refreshStudentWorkspace() {
  await Promise.all([loadSections(), loadStudents()])
}

function scheduleLoad() {
  window.clearTimeout(filterTimeoutId)
  filterTimeoutId = window.setTimeout(() => {
    loadStudents()
  }, 220)
}

function resetFilters() {
  Object.assign(filters, createDefaultFilters())
}

function updateFilters(nextFilters) {
  Object.assign(filters, nextFilters)
}

function openStudentDetail(student) {
  router.push({
    name: 'admin-student-detail',
    params: {
      id: student.userId
    }
  })
}

function openPrintableReport(student) {
  router.push({
    name: 'admin-student-detail',
    params: {
      id: student.userId
    },
    query: {
      print: '1'
    }
  })
}

async function exportSubmissionRecords() {
  error.value = ''
  actionMessage.value = ''

  if (!students.value.length) {
    actionMessage.value = 'No student submissions match the current filters.'
    return
  }

  isExportingSubmissions.value = true

  try {
    const result = await getStudentSubmissionRecordsData(authStore.user)
    const visibleStudentIds = new Set(students.value.map((student) => student.userId))
    const matchingRecords = (result.data || []).filter((record) => visibleStudentIds.has(record.studentId))

    if (!matchingRecords.length) {
      actionMessage.value = 'No submission records are available for the current filters.'
      return
    }

    exportStudentSubmissionRecordsToExcel(matchingRecords, 'student-submission-records')
    actionMessage.value = `Exported ${matchingRecords.length} submission record${matchingRecords.length === 1 ? '' : 's'}.`
  } catch (loadError) {
    error.value = loadError.message || 'Unable to export the student submission records.'
  } finally {
    isExportingSubmissions.value = false
  }
}

async function submitStudentForm() {
  actionMessage.value = ''

  if (!validateStudentForm()) {
    formErrors.form = 'Please correct the highlighted student fields.'
    return
  }

  isSavingStudent.value = true
  formErrors.form = ''

  try {
    let successMessage = ''

    if (editorMode.value === 'edit') {
      await updateStudentRecord(authStore.user, studentForm.userId, studentForm)
      successMessage = 'Student profile updated.'
    } else {
      await createStudentRecord(authStore.user, studentForm)
      successMessage = 'Student account created.'
    }

    await refreshStudentWorkspace()
    isStudentModalOpen.value = false
    resetStudentForm()
    actionMessage.value = successMessage
  } catch (saveError) {
    formErrors.form = saveError.message || 'Unable to save the student record.'
  } finally {
    isSavingStudent.value = false
  }
}

async function toggleStudentStatus(student) {
  actionMessage.value = ''
  const nextStatus = student.accountStatus === 'BANNED' ? 'ACTIVE' : 'BANNED'
  const confirmText =
    nextStatus === 'BANNED'
      ? `Ban ${student.fullName}? This will block student login.`
      : `Unban ${student.fullName}? This will restore student login.`

  if (!window.confirm(confirmText)) {
    return
  }

  busyStudentId.value = student.userId

  try {
    await setStudentRecordStatus(authStore.user, student.userId, nextStatus)

    if (studentForm.userId === student.userId) {
      studentForm.accountStatus = nextStatus
    }

    await refreshStudentWorkspace()
    actionMessage.value =
      nextStatus === 'BANNED' ? 'Student account banned.' : 'Student account restored.'
  } catch (statusError) {
    error.value = statusError.message || 'Unable to update the student account status.'
  } finally {
    busyStudentId.value = ''
  }
}

async function deleteStudent(student) {
  actionMessage.value = ''

  if (
    !window.confirm(
      `Delete ${student.fullName}? This will remove the student profile and saved progress data.`
    )
  ) {
    return
  }

  busyStudentId.value = student.userId

  try {
    await deleteStudentRecord(authStore.user, student.userId)

    if (studentForm.userId === student.userId) {
      closeStudentModal()
    }

    await refreshStudentWorkspace()
    actionMessage.value = 'Student record deleted.'
  } catch (deleteError) {
    error.value = deleteError.message || 'Unable to delete the student record.'
  } finally {
    busyStudentId.value = ''
  }
}

function handleOnline() {
  refreshStudentWorkspace()
}

watch(
  filters,
  () => {
    scheduleLoad()
  },
  {
    deep: true
  }
)

onMounted(() => {
  refreshStudentWorkspace()
  window.addEventListener('online', handleOnline)
})

onBeforeUnmount(() => {
  window.clearTimeout(filterTimeoutId)
  window.removeEventListener('online', handleOnline)
})
</script>

<template>
  <section class="page-grid">
    <section class="page-card section-card stack-md">
      <div class="admin-students__top page-head">
        <div class="stack-sm">
          <span class="eyebrow">Student Monitoring</span>
          <h2 class="heading-md">Teacher-ready student management</h2>
          <p class="text-soft">
            Review live classroom counts, manage student accounts, and export clean submission
            records for every student currently included by the active filters.
          </p>
          <p v-if="meta?.warning" class="error-text">{{ meta.warning }}</p>
          <p v-if="error" class="error-text">{{ error }}</p>
          <p v-else-if="actionMessage" class="success-text">{{ actionMessage }}</p>
        </div>

        <div class="admin-students__top-actions page-actions no-print">
          <button class="button button-primary no-print" type="button" @click="openCreateStudentModal">
            Create Student
          </button>
          <button
            class="button button-secondary no-print"
            type="button"
            :disabled="isExportingSubmissions || isLoading"
            @click="exportSubmissionRecords"
          >
            {{ isExportingSubmissions ? 'Exporting...' : 'Export Matching Submissions to Excel' }}
          </button>
          <button class="button button-secondary no-print" type="button" @click="refreshStudentWorkspace">
            {{ isLoading ? 'Refreshing...' : 'Refresh Workspace' }}
          </button>
        </div>
      </div>

      <div class="summary-grid">
        <AdminStatCard
          title="Visible Students"
          :value="students.length"
          description="Students currently shown after filtering."
        />
        <AdminStatCard
          title="Passed"
          :value="visiblePassed"
          description="Visible learners who already reached PASSED."
          tone="accent"
        />
        <AdminStatCard
          title="In Progress"
          :value="visibleInProgress"
          description="Visible learners who are still in the quest flow."
          tone="secondary"
        />
        <AdminStatCard
          title="Banned Accounts"
          :value="visibleBanned"
          description="Student accounts currently blocked from signing in."
          tone="secondary"
        />
      </div>
    </section>

    <StudentFilters
      :model-value="filters"
      :sections="sections"
      :quests="questOptions"
      @update:model-value="updateFilters"
      @reset="resetFilters"
    />

    <StudentTable
      :students="students"
      :busy-student-id="busyStudentId"
      @view-detail="openStudentDetail"
      @edit-student="fillStudentForm"
      @toggle-status="toggleStudentStatus"
      @delete-student="deleteStudent"
      @print-report="openPrintableReport"
    />

    <div v-if="isStudentModalOpen" class="admin-students__modal" @click.self="closeStudentModal">
      <div class="admin-students__modal-scrim" @click="closeStudentModal"></div>

      <section class="admin-students__modal-panel page-card section-card stack-md">
        <div class="admin-students__modal-top">
          <div class="stack-sm">
            <span class="eyebrow">Teacher Controls</span>
            <h3 class="heading-sm">{{ formTitle }}</h3>
            <p class="text-soft">{{ formDescription }}</p>
          </div>

          <button class="button button-ghost" type="button" :disabled="isSavingStudent" @click="closeStudentModal">
            Close
          </button>
        </div>

        <form class="admin-students__form" @submit.prevent="submitStudentForm">
          <label class="field-group">
            <span class="field-label">Full Name</span>
            <input v-model="studentForm.fullName" class="field-input" type="text" autocomplete="name" />
            <span v-if="formErrors.fullName" class="error-text">{{ formErrors.fullName }}</span>
          </label>

          <label class="field-group">
            <span class="field-label">Username</span>
            <input
              v-model="studentForm.username"
              class="field-input"
              type="text"
              autocomplete="username"
            />
            <span v-if="formErrors.username" class="error-text">{{ formErrors.username }}</span>
          </label>

          <label class="field-group">
            <span class="field-label">Email</span>
            <input v-model="studentForm.email" class="field-input" type="email" autocomplete="email" />
            <span v-if="formErrors.email" class="error-text">{{ formErrors.email }}</span>
          </label>

          <label class="field-group">
            <span class="field-label">Birthday</span>
            <input v-model="studentForm.birthday" class="field-input" type="date" autocomplete="bday" />
            <span v-if="formErrors.birthday" class="error-text">{{ formErrors.birthday }}</span>
          </label>

          <label class="field-group">
            <span class="field-label">Section / Class</span>
            <input v-model="studentForm.section" class="field-input" type="text" />
            <span v-if="formErrors.section" class="error-text">{{ formErrors.section }}</span>
          </label>

          <label class="field-group">
            <span class="field-label">Account Status</span>
            <select v-model="studentForm.accountStatus" class="field-input">
              <option value="ACTIVE">Active</option>
              <option value="BANNED">Banned</option>
            </select>
          </label>

          <label class="field-group admin-students__password-field">
            <span class="field-label">
              {{ editorMode === 'edit' ? 'New Password (Optional)' : 'Password' }}
            </span>
            <input
              v-model="studentForm.password"
              class="field-input"
              type="password"
              :autocomplete="editorMode === 'edit' ? 'new-password' : 'off'"
            />
            <span class="text-soft admin-students__password-help">
              {{
                editorMode === 'edit'
                  ? 'Leave blank to keep the current password.'
                  : 'Create the first login password for this student.'
              }}
            </span>
            <span v-if="formErrors.password" class="error-text">{{ formErrors.password }}</span>
          </label>

          <span v-if="formErrors.form" class="error-text">{{ formErrors.form }}</span>

          <div class="admin-students__form-actions">
            <button class="button button-primary" type="submit" :disabled="isSavingStudent">
              {{ submitLabel }}
            </button>
            <button class="button button-ghost" type="button" :disabled="isSavingStudent" @click="closeStudentModal">
              Cancel
            </button>
          </div>
        </form>
      </section>
    </div>
  </section>
</template>

<style scoped>
.admin-students__top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.admin-students__top-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.admin-students__modal {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 1rem;
}

.admin-students__modal-scrim {
  position: absolute;
  inset: 0;
  background: rgba(39, 66, 61, 0.28);
  backdrop-filter: blur(4px);
}

.admin-students__modal-panel {
  position: relative;
  width: min(860px, 100%);
  max-height: min(92vh, 900px);
  overflow-y: auto;
}

.admin-students__modal-top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.admin-students__form {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.admin-students__password-field {
  grid-column: 1 / -1;
}

.admin-students__password-help {
  font-size: 0.9rem;
}

.admin-students__form-actions {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

@media (max-width: 720px) {
  .admin-students__form {
    grid-template-columns: 1fr;
  }
}
</style>
