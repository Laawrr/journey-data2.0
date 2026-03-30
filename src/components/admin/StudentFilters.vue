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
      <label class="field-group student-filters__search">
        <span class="student-filters__label-chip">Search</span>
        <div class="student-filters__search-box">
          <span class="student-filters__search-icon">Search</span>
          <input
            :value="modelValue.search"
            class="field-input student-filters__input student-filters__input--search"
            type="text"
            placeholder="Search by name, username, email, or section"
            @input="updateField('search', $event.target.value)"
          />
        </div>
      </label>

      <label class="field-group student-filters__control">
        <span class="student-filters__label-chip">Section</span>
        <select
          :value="modelValue.section"
          class="field-input student-filters__input"
          @change="updateField('section', $event.target.value)"
        >
          <option value="">All Sections</option>
          <option v-for="section in sections" :key="section" :value="section">{{ section }}</option>
        </select>
      </label>

      <label class="field-group student-filters__control">
        <span class="student-filters__label-chip">Account</span>
        <select
          :value="modelValue.accountStatus"
          class="field-input student-filters__input"
          @change="updateField('accountStatus', $event.target.value)"
        >
          <option value="">All Accounts</option>
          <option value="ACTIVE">Active</option>
          <option value="BANNED">Banned</option>
        </select>
      </label>

      <label class="field-group student-filters__control">
        <span class="student-filters__label-chip">Status</span>
        <select
          :value="modelValue.status"
          class="field-input student-filters__input"
          @change="updateField('status', $event.target.value)"
        >
          <option value="">All Statuses</option>
          <option value="NOT_STARTED">Not Started</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="PASSED">Passed</option>
        </select>
      </label>

      <label class="field-group student-filters__control">
        <span class="student-filters__label-chip">Quest</span>
        <select
          :value="modelValue.currentQuest"
          class="field-input student-filters__input"
          @change="updateField('currentQuest', $event.target.value)"
        >
          <option value="">All Quests</option>
          <option v-for="quest in quests" :key="quest.value" :value="quest.value">
            {{ quest.label }}
          </option>
        </select>
      </label>

      <label class="field-group student-filters__control">
        <span class="student-filters__label-chip">Passed</span>
        <select
          :value="modelValue.passed"
          class="field-input student-filters__input"
          @change="updateField('passed', $event.target.value)"
        >
          <option value="">All</option>
          <option value="yes">Passed Only</option>
          <option value="no">Not Passed</option>
        </select>
      </label>

      <label class="field-group student-filters__control">
        <span class="student-filters__label-chip">Sort</span>
        <select
          :value="modelValue.sortBy"
          class="field-input student-filters__input"
          @change="updateField('sortBy', $event.target.value)"
        >
          <option value="name">Name</option>
          <option value="section">Section</option>
          <option value="score">Total Score</option>
          <option value="updated">Last Updated</option>
          <option value="status">Completion Status</option>
        </select>
      </label>

      <label class="field-group student-filters__control">
        <span class="student-filters__label-chip">Direction</span>
        <select
          :value="modelValue.sortDirection"
          class="field-input student-filters__input"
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
  display: flex;
  gap: 0.85rem;
  align-items: end;
  flex-wrap: wrap;
  padding: 1.15rem;
  border: 1px solid rgba(135, 76, 98, 0.08);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.88), rgba(247, 251, 250, 0.94)),
    radial-gradient(circle at top left, rgba(242, 211, 136, 0.12), transparent 38%);
}

.student-filters__grid {
  flex: 1 1 960px;
  display: grid;
  gap: 0.85rem;
  grid-template-columns: minmax(250px, 2.2fr) repeat(7, minmax(120px, 1fr));
}

.student-filters__actions {
  display: flex;
  flex: 0 0 auto;
  justify-content: flex-end;
  align-self: end;
}

.student-filters__search {
  grid-column: span 2;
}

.student-filters__control,
.student-filters__search {
  gap: 0.45rem;
}

.student-filters__label-chip {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  min-height: 1.9rem;
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  background: rgba(242, 211, 136, 0.22);
  color: var(--color-primary);
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.student-filters__search-box {
  position: relative;
}

.student-filters__search-icon {
  position: absolute;
  top: 50%;
  left: 1rem;
  transform: translateY(-50%);
  width: 1rem;
  overflow: hidden;
  color: transparent;
}

.student-filters__search-icon::before,
.student-filters__search-icon::after {
  content: '';
  position: absolute;
  display: block;
}

.student-filters__search-icon::before {
  inset: 0.05rem auto auto 0;
  width: 0.72rem;
  height: 0.72rem;
  border: 2px solid rgba(88, 114, 109, 0.72);
  border-radius: 50%;
}

.student-filters__search-icon::after {
  right: 0.02rem;
  bottom: 0.02rem;
  width: 0.42rem;
  height: 2px;
  border-radius: 999px;
  background: rgba(88, 114, 109, 0.72);
  transform: rotate(45deg);
  transform-origin: right center;
}

.student-filters__input {
  min-height: 52px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.9);
}

.student-filters__input--search {
  padding-left: 2.9rem;
}

@media (max-width: 1180px) {
  .student-filters__grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .student-filters__search {
    grid-column: span 4;
  }
}

@media (max-width: 760px) {
  .student-filters__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .student-filters__search {
    grid-column: span 2;
  }
}

@media (max-width: 560px) {
  .student-filters {
    align-items: stretch;
  }

  .student-filters__grid {
    grid-template-columns: 1fr;
  }

  .student-filters__search {
    grid-column: span 1;
  }

  .student-filters__actions {
    width: 100%;
  }

  .student-filters__actions .button {
    width: 100%;
  }
}
</style>
