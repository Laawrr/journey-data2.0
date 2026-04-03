<script setup>
import { computed, reactive, ref } from 'vue'
import {
  createAdminQuestContentRecord,
  deleteAdminQuestContentRecord,
  listAdminQuestContentData,
  updateAdminQuestContentRecord
} from '@/services/adminService'
import { loadQuestContent } from '@/services/questContent'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const QUESTION_TYPES = [
  'multiple_choice',
  'true_false',
  'short_answer',
  'long_answer',
  'essay',
  'computed_response',
  'reflection',
  'discussion'
]

const ACTIVITY_TYPES = ['quiz', 'discussion', 'assessment', 'review']

function createEmptyForm() {
  return {
    sheetRow: null,
    questId: '',
    questSlug: '',
    sectionName: 'main',
    activityType: 'quiz',
    questionId: '',
    order: 1,
    questionType: 'short_answer',
    question: '',
    promptText: '',
    possibleAnswersText: '',
    correctAnswerText: '',
    explanation: '',
    points: 1,
    required: true,
    sourceNotes: '',
    inputMode: '',
    answerFormat: ''
  }
}

const rows = ref([])
const meta = ref(null)
const isLoading = ref(false)
const error = ref('')
const search = ref('')
const questFilter = ref('')
const isEditorOpen = ref(false)
const isSaving = ref(false)
const editorMode = ref('create')
const form = reactive(createEmptyForm())
const formError = ref('')
const deleteTarget = ref(null)
const isDeleting = ref(false)

const questOptions = computed(() => {
  const set = new Set()
  rows.value.forEach((row) => {
    if (row.questId) {
      set.add(row.questId)
    }
  })
  return [...set].sort()
})

const filteredRows = computed(() => {
  const q = search.value.trim().toLowerCase()
  const quest = questFilter.value.trim()

  return rows.value.filter((row) => {
    if (quest && row.questId !== quest) {
      return false
    }

    if (!q) {
      return true
    }

    const hay = [
      row.questId,
      row.questSlug,
      row.sectionName,
      row.questionId,
      row.questionType,
      row.question,
      row.promptText
    ]
      .join(' ')
      .toLowerCase()

    return hay.includes(q)
  })
})

function fillFormFromRow(row) {
  form.sheetRow = row.sheetRow
  form.questId = row.questId || ''
  form.questSlug = row.questSlug || ''
  form.sectionName = row.sectionName || 'main'
  form.activityType = row.activityType || 'quiz'
  form.questionId = row.questionId || ''
  form.order = Number(row.order) || 1
  form.questionType = row.questionType || 'short_answer'
  form.question = row.question || ''
  form.promptText = row.promptText || ''
  form.possibleAnswersText = formatPossibleAnswersForEditor(row.possibleAnswers)
  form.correctAnswerText = formatCorrectAnswerForEditor(row.correctAnswer)
  form.explanation = row.explanation || ''
  form.points = Number(row.points) || 1
  form.required = Boolean(row.required)
  form.sourceNotes = row.sourceNotes || ''
  form.inputMode = row.inputMode || ''
  form.answerFormat = row.answerFormat || ''
}

function formatPossibleAnswersForEditor(value) {
  if (value === undefined || value === null || value === '') {
    return ''
  }

  if (Array.isArray(value)) {
    return value.join('\n')
  }

  const text = String(value).trim()

  if (text.startsWith('[') || text.startsWith('{')) {
    return text
  }

  return text
}

function formatCorrectAnswerForEditor(value) {
  if (value === undefined || value === null || value === '') {
    return ''
  }

  if (typeof value === 'object') {
    try {
      return JSON.stringify(value, null, 2)
    } catch {
      return String(value)
    }
  }

  const text = String(value).trim()

  if (text.startsWith('{') || text.startsWith('[')) {
    return text
  }

  return text
}

function parsePossibleAnswersSubmit(raw) {
  const text = String(raw || '').trim()

  if (!text) {
    return ''
  }

  if (text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text)
      return Array.isArray(parsed) ? parsed : text
    } catch {
      return text
    }
  }

  const lines = text
    .split('\n')
    .map((line) => line.replace(/^\s*[-*]\s*/, '').trim())
    .filter(Boolean)

  return lines.length ? lines : ''
}

function parseCorrectAnswerSubmit(raw) {
  const text = String(raw || '').trim()

  if (!text) {
    return ''
  }

  if (text.startsWith('{') || text.startsWith('[')) {
    try {
      return JSON.parse(text)
    } catch {
      return text
    }
  }

  return text
}

function buildPayload() {
  return {
    questId: String(form.questId || '').trim(),
    questSlug: String(form.questSlug || '').trim(),
    sectionName: String(form.sectionName || '').trim() || 'main',
    activityType: String(form.activityType || '').trim() || 'quiz',
    questionId: String(form.questionId || '').trim(),
    order: Number(form.order) || 1,
    questionType: String(form.questionType || '').trim() || 'short_answer',
    question: String(form.question || '').trim(),
    promptText: String(form.promptText || '').trim(),
    possibleAnswers: parsePossibleAnswersSubmit(form.possibleAnswersText),
    correctAnswer: parseCorrectAnswerSubmit(form.correctAnswerText),
    explanation: String(form.explanation || '').trim(),
    points: Number(form.points) || 1,
    required: Boolean(form.required),
    sourceNotes: String(form.sourceNotes || '').trim(),
    inputMode: String(form.inputMode || '').trim(),
    answerFormat: String(form.answerFormat || '').trim()
  }
}

function validateForm(payload) {
  if (!payload.questId) {
    return 'Quest ID is required.'
  }

  if (!payload.questionId) {
    return 'Question ID is required.'
  }

  if (!payload.question) {
    return 'Question text is required.'
  }

  return ''
}

async function loadRows() {
  isLoading.value = true
  error.value = ''

  try {
    const result = await listAdminQuestContentData(authStore.user)
    rows.value = result.data || []
    meta.value = result.meta
  } catch (loadError) {
    error.value = loadError.message || 'Unable to load quest content.'
  } finally {
    isLoading.value = false
  }
}

function openCreate() {
  editorMode.value = 'create'
  Object.assign(form, createEmptyForm())
  formError.value = ''
  isEditorOpen.value = true
}

function openEdit(row) {
  editorMode.value = 'edit'
  fillFormFromRow(row)
  formError.value = ''
  isEditorOpen.value = true
}

function closeEditor() {
  if (isSaving.value) {
    return
  }

  isEditorOpen.value = false
  Object.assign(form, createEmptyForm())
  formError.value = ''
}

async function submitForm() {
  const payload = buildPayload()
  const validationMessage = validateForm(payload)

  if (validationMessage) {
    formError.value = validationMessage
    return
  }

  formError.value = ''
  isSaving.value = true

  try {
    if (editorMode.value === 'create') {
      await createAdminQuestContentRecord(authStore.user, payload)
    } else {
      await updateAdminQuestContentRecord(authStore.user, form.sheetRow, payload)
    }

    await loadQuestContent(true)
    await loadRows()
    closeEditor()
  } catch (saveError) {
    formError.value = saveError.message || 'Unable to save this row.'
  } finally {
    isSaving.value = false
  }
}

function openDelete(row) {
  deleteTarget.value = row
}

function closeDelete() {
  if (isDeleting.value) {
    return
  }

  deleteTarget.value = null
}

async function confirmDelete() {
  if (!deleteTarget.value) {
    return
  }

  isDeleting.value = true
  error.value = ''

  try {
    await deleteAdminQuestContentRecord(authStore.user, {
      sheetRow: deleteTarget.value.sheetRow
    })
    await loadQuestContent(true)
    await loadRows()
    closeDelete()
  } catch (deleteError) {
    error.value = deleteError.message || 'Unable to delete this row.'
  } finally {
    isDeleting.value = false
  }
}

function clip(text, max = 72) {
  const value = String(text || '')

  if (value.length <= max) {
    return value
  }

  return `${value.slice(0, max - 1)}…`
}

loadRows()
</script>

<template>
  <section class="page-grid admin-quiz">
    <section class="page-card section-card admin-quiz__intro stack-md">
      <div class="admin-quiz__top page-head">
        <div class="stack-sm">
          <span class="eyebrow">Quest content</span>
          <h2 class="heading-md">Quiz &amp; question management</h2>
          <p class="text-soft admin-quiz__lede">
            Rows are stored in the Google Sheet <strong>QuestContent</strong> tab—the same source the
            learner app uses for sheet-backed quests. Edits apply to new loads everywhere.
          </p>
          <p v-if="meta?.warning" class="error-text">{{ meta.warning }}</p>
          <p v-if="error" class="error-text">{{ error }}</p>
        </div>

        <div class="admin-quiz__actions page-actions">
          <button class="button button-secondary" type="button" :disabled="isLoading" @click="loadRows">
            {{ isLoading ? 'Refreshing…' : 'Refresh' }}
          </button>
          <button class="button button-accent" type="button" @click="openCreate">Add question</button>
        </div>
      </div>

      <div class="admin-quiz__filters">
        <label class="field-group admin-quiz__search">
          <span class="field-label">Search</span>
          <input
            v-model="search"
            class="field-input"
            type="search"
            placeholder="Quest, question ID, prompt…"
            autocomplete="off"
          />
        </label>

        <label class="field-group">
          <span class="field-label">Quest</span>
          <select v-model="questFilter" class="field-input">
            <option value="">All quests</option>
            <option v-for="q in questOptions" :key="q" :value="q">{{ q }}</option>
          </select>
        </label>
      </div>
    </section>

    <section class="page-card section-card admin-quiz__table-card">
      <p v-if="isLoading" class="text-soft admin-quiz__empty">Loading quest content…</p>
      <p v-else-if="!filteredRows.length" class="text-soft admin-quiz__empty">
        No rows match the current filters.
      </p>

      <div v-else class="admin-quiz__table-shell data-table-shell">
        <div class="data-table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Quest</th>
                <th>Q ID</th>
                <th>Order</th>
                <th>Type</th>
                <th>Question</th>
                <th>Pts</th>
                <th>Required</th>
                <th class="admin-quiz__col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in filteredRows" :key="row.sheetRow">
                <td>{{ row.questId }}</td>
                <td>{{ row.questionId }}</td>
                <td>{{ row.order }}</td>
                <td>{{ row.questionType }}</td>
                <td class="admin-quiz__cell-question">{{ clip(row.question) }}</td>
                <td>{{ row.points }}</td>
                <td>{{ row.required ? 'Yes' : 'No' }}</td>
                <td class="admin-quiz__col-actions">
                  <div class="admin-quiz__row-actions">
                    <button class="button button-ghost button-sm" type="button" @click="openEdit(row)">
                      Edit
                    </button>
                    <button class="button button-ghost button-sm" type="button" @click="openDelete(row)">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <div v-if="isEditorOpen" class="admin-quiz__modal" @click.self="closeEditor">
      <div class="admin-quiz__modal-scrim" @click="closeEditor"></div>

      <section class="admin-quiz__modal-panel page-card section-card stack-md">
        <div class="admin-quiz__modal-top">
          <div class="stack-sm">
            <span class="eyebrow">QuestContent row</span>
            <h3 class="heading-sm">
              {{ editorMode === 'create' ? 'Add question' : 'Edit question' }}
            </h3>
            <p class="text-soft">
              Optional fields can be left blank. Use one answer per line for choices, or paste JSON for
              structured correct answers.
            </p>
          </div>

          <button class="button button-ghost" type="button" :disabled="isSaving" @click="closeEditor">
            Close
          </button>
        </div>

        <form class="admin-quiz__form" @submit.prevent="submitForm">
          <label class="field-group">
            <span class="field-label">questId</span>
            <input v-model="form.questId" class="field-input" type="text" required />
          </label>

          <label class="field-group">
            <span class="field-label">questSlug</span>
            <input v-model="form.questSlug" class="field-input" type="text" />
          </label>

          <label class="field-group">
            <span class="field-label">sectionName</span>
            <input v-model="form.sectionName" class="field-input" type="text" />
          </label>

          <label class="field-group">
            <span class="field-label">activityType</span>
            <select v-model="form.activityType" class="field-input">
              <option v-for="a in ACTIVITY_TYPES" :key="a" :value="a">{{ a }}</option>
            </select>
          </label>

          <label class="field-group">
            <span class="field-label">questionId</span>
            <input v-model="form.questionId" class="field-input" type="text" required />
          </label>

          <label class="field-group">
            <span class="field-label">order</span>
            <input v-model.number="form.order" class="field-input" type="number" min="1" step="1" />
          </label>

          <label class="field-group">
            <span class="field-label">questionType</span>
            <select v-model="form.questionType" class="field-input">
              <option v-for="t in QUESTION_TYPES" :key="t" :value="t">{{ t }}</option>
            </select>
          </label>

          <label class="field-group admin-quiz__full">
            <span class="field-label">question</span>
            <textarea v-model="form.question" class="field-input" rows="2" required></textarea>
          </label>

          <label class="field-group admin-quiz__full">
            <span class="field-label">promptText</span>
            <textarea v-model="form.promptText" class="field-input" rows="2"></textarea>
          </label>

          <label class="field-group admin-quiz__full">
            <span class="field-label">possibleAnswers (one per line or JSON array)</span>
            <textarea v-model="form.possibleAnswersText" class="field-input" rows="3"></textarea>
          </label>

          <label class="field-group admin-quiz__full">
            <span class="field-label">correctAnswer (text or JSON)</span>
            <textarea v-model="form.correctAnswerText" class="field-input" rows="3"></textarea>
          </label>

          <label class="field-group admin-quiz__full">
            <span class="field-label">explanation</span>
            <textarea v-model="form.explanation" class="field-input" rows="2"></textarea>
          </label>

          <label class="field-group">
            <span class="field-label">points</span>
            <input v-model.number="form.points" class="field-input" type="number" min="0" step="1" />
          </label>

          <label class="field-group admin-quiz__checkbox">
            <input v-model="form.required" type="checkbox" />
            <span class="field-label">required</span>
          </label>

          <label class="field-group admin-quiz__full">
            <span class="field-label">sourceNotes</span>
            <input v-model="form.sourceNotes" class="field-input" type="text" />
          </label>

          <label class="field-group">
            <span class="field-label">inputMode</span>
            <input v-model="form.inputMode" class="field-input" type="text" placeholder="e.g. math" />
          </label>

          <label class="field-group">
            <span class="field-label">answerFormat</span>
            <input
              v-model="form.answerFormat"
              class="field-input"
              type="text"
              placeholder="e.g. math_expression"
            />
          </label>

          <p v-if="formError" class="error-text admin-quiz__full">{{ formError }}</p>

          <div class="admin-quiz__form-actions">
            <button class="button button-primary" type="submit" :disabled="isSaving">
              {{ isSaving ? 'Saving…' : editorMode === 'create' ? 'Create row' : 'Save changes' }}
            </button>
            <button class="button button-ghost" type="button" :disabled="isSaving" @click="closeEditor">
              Cancel
            </button>
          </div>
        </form>
      </section>
    </div>

    <div v-if="deleteTarget" class="admin-quiz__modal" @click.self="closeDelete">
      <div class="admin-quiz__modal-scrim" @click="closeDelete"></div>

      <section class="admin-quiz__delete-panel page-card section-card stack-md">
        <h3 class="heading-sm">Delete question row?</h3>
        <p class="text-soft">
          This removes the sheet row for
          <strong>{{ deleteTarget.questId }} / {{ deleteTarget.questionId }}</strong>. Learners will not
          see this item after the next content refresh.
        </p>
        <div class="admin-quiz__form-actions">
          <button class="button button-accent" type="button" :disabled="isDeleting" @click="confirmDelete">
            {{ isDeleting ? 'Deleting…' : 'Delete' }}
          </button>
          <button class="button button-ghost" type="button" :disabled="isDeleting" @click="closeDelete">
            Cancel
          </button>
        </div>
      </section>
    </div>
  </section>
</template>

<style scoped>
.admin-quiz__intro {
  gap: 1.25rem;
}

.admin-quiz__lede {
  max-width: 46rem;
}

.admin-quiz__lede strong {
  font-weight: 800;
  color: var(--color-primary);
}

.admin-quiz__top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.admin-quiz__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: flex-end;
}

.admin-quiz__filters {
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(0, 1.4fr) minmax(160px, 0.6fr);
  align-items: end;
}

.admin-quiz__table-card {
  min-width: 0;
}

.admin-quiz__empty {
  margin: 0 0 0.5rem;
}

.admin-quiz__cell-question {
  max-width: 280px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.admin-quiz__col-actions {
  width: 9.5rem;
  white-space: nowrap;
}

.admin-quiz__row-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.button-sm {
  padding: 0.35rem 0.65rem;
  font-size: 0.82rem;
  min-height: 0;
}

.admin-quiz__modal {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 1rem;
}

.admin-quiz__modal-scrim {
  position: absolute;
  inset: 0;
  background: rgba(39, 66, 61, 0.28);
  backdrop-filter: blur(4px);
}

.admin-quiz__modal-panel {
  position: relative;
  width: min(920px, 100%);
  max-height: min(92vh, 960px);
  overflow-y: auto;
}

.admin-quiz__delete-panel {
  position: relative;
  width: min(420px, 100%);
}

.admin-quiz__modal-top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.admin-quiz__form {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.admin-quiz__full {
  grid-column: 1 / -1;
}

.admin-quiz__checkbox {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
}

.admin-quiz__checkbox .field-label {
  margin: 0;
}

.admin-quiz__form-actions {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

@media (max-width: 720px) {
  .admin-quiz__filters {
    grid-template-columns: 1fr;
  }

  .admin-quiz__form {
    grid-template-columns: 1fr;
  }

  .admin-quiz__cell-question {
    max-width: 160px;
  }
}
</style>
