<script setup>
const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  },
  sections: {
    type: Array,
    default: () => []
  },
  quests: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue', 'reset'])

function updateField(field, value) {
  emit('update:modelValue', {
    ...props.modelValue,
    [field]: value
  })
}
</script>

<template>
  <section class="page-card student-filters">
    <div class="student-filters__grid">
      <label class="field-group">
        <span class="field-label">Search</span>
        <input
          :value="modelValue.search"
          class="field-input"
          type="text"
          placeholder="Name, email, or section"
          @input="updateField('search', $event.target.value)"
        />
      </label>

      <label class="field-group">
        <span class="field-label">Section</span>
        <select
          :value="modelValue.section"
          class="field-input"
          @change="updateField('section', $event.target.value)"
        >
          <option value="">All Sections</option>
          <option v-for="section in sections" :key="section" :value="section">{{ section }}</option>
        </select>
      </label>

      <label class="field-group">
        <span class="field-label">Status</span>
        <select
          :value="modelValue.status"
          class="field-input"
          @change="updateField('status', $event.target.value)"
        >
          <option value="">All Statuses</option>
          <option value="NOT_STARTED">Not Started</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="PASSED">Passed</option>
        </select>
      </label>

      <label class="field-group">
        <span class="field-label">Current Quest</span>
        <select
          :value="modelValue.currentQuest"
          class="field-input"
          @change="updateField('currentQuest', $event.target.value)"
        >
          <option value="">All Quests</option>
          <option v-for="quest in quests" :key="quest.value" :value="quest.value">
            {{ quest.label }}
          </option>
        </select>
      </label>

      <label class="field-group">
        <span class="field-label">Passed</span>
        <select
          :value="modelValue.passed"
          class="field-input"
          @change="updateField('passed', $event.target.value)"
        >
          <option value="">All</option>
          <option value="yes">Passed Only</option>
          <option value="no">Not Passed</option>
        </select>
      </label>

      <label class="field-group">
        <span class="field-label">Sort By</span>
        <select
          :value="modelValue.sortBy"
          class="field-input"
          @change="updateField('sortBy', $event.target.value)"
        >
          <option value="name">Name</option>
          <option value="section">Section</option>
          <option value="score">Total Score</option>
          <option value="updated">Last Updated</option>
          <option value="status">Completion Status</option>
        </select>
      </label>

      <label class="field-group">
        <span class="field-label">Direction</span>
        <select
          :value="modelValue.sortDirection"
          class="field-input"
          @change="updateField('sortDirection', $event.target.value)"
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </label>
    </div>

    <div class="student-filters__actions">
      <button class="button button-ghost" type="button" @click="$emit('reset')">Reset Filters</button>
    </div>
  </section>
</template>

<style scoped>
.student-filters {
  display: grid;
  gap: 1rem;
  padding: 1.2rem;
}

.student-filters__grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
}

.student-filters__actions {
  display: flex;
  justify-content: flex-end;
}
</style>
