<script setup>
import { QUESTS } from '@/services/questCatalog'

const props = defineProps({
  progress: {
    type: Object,
    required: true
  }
})

function getStatusForQuest(questId) {
  const fieldMap = {
    'quest-1': 'quest1Status',
    'quest-2': 'quest2Status',
    'quest-3': 'quest3Status',
    'quest-4': 'quest4Status',
    'quest-5': 'quest5Status',
    'quest-6': 'quest6Status',
    'end-quest': 'endQuestStatus'
  }

  return props.progress[fieldMap[questId]] || 'Locked'
}
</script>

<template>
  <div class="student-progress-panel">
    <article v-for="quest in QUESTS" :key="quest.id" class="student-progress-panel__card">
      <span class="eyebrow">{{ quest.id === 'end-quest' ? 'END QUEST' : `Quest ${quest.order}` }}</span>
      <h3 class="heading-sm">{{ quest.title }}</h3>
      <p class="student-progress-panel__status">{{ getStatusForQuest(quest.id) }}</p>
    </article>
  </div>
</template>

<style scoped>
.student-progress-panel {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.student-progress-panel__card {
  display: grid;
  gap: 0.7rem;
  padding: 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.9), rgba(247, 251, 250, 0.8)),
    rgba(255, 255, 255, 0.76);
}

.student-progress-panel__status {
  margin: 0;
  color: var(--color-primary);
  font-weight: 800;
}
</style>
