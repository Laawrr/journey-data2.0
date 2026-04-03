<script setup>
const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  },
  sections: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue'])

function updateField(field, value) {
  emit('update:modelValue', {
    ...props.modelValue,
    [field]: value
  })
}
</script>

<template>
  <section class="page-card report-filter-panel no-print">
    <label class="field-group">
      <span class="field-label">Report Type</span>
      <select
        :value="modelValue.reportType"
        class="field-input"
        @change="updateField('reportType', $event.target.value)"
      >
        <option value="overall">Overall Class Report</option>
        <option value="section">By Section Report</option>
        <option value="passed">Passed Students Report</option>
        <option value="incomplete">Incomplete Students Report</option>
      </select>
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
  </section>
</template>

<style scoped>
.report-filter-panel {
  display: grid;
  gap: 1rem;
  padding: 1.1rem;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}
</style>
