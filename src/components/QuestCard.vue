<script setup>
import LockedOverlay from './LockedOverlay.vue'
import ProgressBar from './ProgressBar.vue'
import StatusBadge from './StatusBadge.vue'

defineProps({
  quest: {
    type: Object,
    required: true
  },
  status: {
    type: String,
    required: true
  },
  progressValue: {
    type: Number,
    default: 0
  },
  actionLabel: {
    type: String,
    default: 'Start'
  },
  locked: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['open'])
</script>

<template>
  <article
    class="quest-card"
    :class="{
      'quest-card--locked': locked,
      'quest-card--ending': quest.type === 'ending'
    }"
  >
    <div class="quest-card__top">
      <span class="quest-card__order">
        {{ quest.type === 'ending' ? 'END QUEST' : `Quest ${quest.order}` }}
      </span>
      <StatusBadge :status="status" />
    </div>

    <div class="stack-md">
      <div v-if="quest.cardImage" class="quest-card__art">
        <img class="quest-card__image" :src="quest.cardImage" :alt="quest.title" />
      </div>
      <div class="stack-sm">
        <h3 class="heading-md">{{ quest.title }}</h3>
        <p class="text-soft">{{ quest.description }}</p>
      </div>

      <ProgressBar :value="progressValue" label="Quest progress" />
    </div>

    <button class="button button-primary quest-card__button" type="button" :disabled="locked" @click="emit('open')">
      {{ actionLabel }}
    </button>

    <LockedOverlay v-if="locked" />
  </article>
</template>

<style scoped>
.quest-card {
  position: relative;
  display: grid;
  gap: 1.2rem;
  padding: 1.35rem;
  min-height: 320px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  border-radius: var(--radius-xl);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.88), rgba(247, 251, 250, 0.78)),
    linear-gradient(135deg, rgba(167, 210, 203, 0.2), transparent);
  box-shadow: var(--shadow-card);
  transition:
    transform var(--transition-base),
    box-shadow var(--transition-base);
}

.quest-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 18px 40px rgba(89, 122, 116, 0.18);
}

.quest-card--locked:hover {
  transform: none;
}

.quest-card--ending {
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.48), transparent 30%),
    linear-gradient(180deg, rgba(135, 76, 98, 0.92), rgba(122, 67, 88, 0.88));
  color: #fff8fb;
}

.quest-card--ending .text-soft,
.quest-card--ending .quest-card__order {
  color: #fff1f6;
}

.quest-card--ending :deep(.progress-head),
.quest-card--ending :deep(.progress-head strong) {
  color: #fff7f3;
}

.quest-card--ending :deep(.progress-track) {
  background: rgba(255, 255, 255, 0.18);
}

.quest-card--ending .quest-card__button {
  background: var(--color-accent);
  color: #5d4211;
  box-shadow: 0 12px 24px rgba(242, 211, 136, 0.22);
}

.quest-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.quest-card__art {
  display: grid;
  place-items: center;
  min-height: 112px;
  padding: 0.5rem;
  border-radius: calc(var(--radius-lg) - 4px);
  background:
    radial-gradient(circle at top center, rgba(242, 211, 136, 0.2), transparent 58%),
    rgba(255, 255, 255, 0.42);
}

.quest-card__image {
  display: block;
  width: 100%;
  max-width: 110px;
  max-height: 112px;
  object-fit: contain;
}

.quest-card__order {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 800;
  color: var(--color-primary);
}

.quest-card__button {
  width: 100%;
  margin-top: auto;
}
</style>
