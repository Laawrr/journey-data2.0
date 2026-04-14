<script setup>
import QuestLabelCapsule from './QuestLabelCapsule.vue'
import LockedOverlay from './LockedOverlay.vue'

defineProps({
  quest: {
    type: Object,
    required: true
  },
  actionLabel: {
    type: String,
    default: 'Start'
  },
  locked: {
    type: Boolean,
    default: false
  },
  supportLabel: {
    type: String,
    default: ''
  },
  supportTone: {
    type: String,
    default: 'neutral'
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
    <span
      v-if="supportLabel"
      class="quest-card__support-badge"
      :class="`quest-card__support-badge--${supportTone}`"
    >
      {{ supportLabel }}
    </span>

    <div class="quest-card__body">
      <QuestLabelCapsule
        :label="quest.type === 'ending' ? 'END QUEST' : `Quest ${quest.order}`"
        :tone="quest.type === 'ending' ? 'ending' : 'default'"
      />

      <div class="stack-sm quest-card__copy">
        <h3 class="quest-card__title">{{ quest.title }}</h3>
        <p class="quest-card__description">{{ quest.description }}</p>
      </div>

      <div v-if="quest.cardImage && !locked" class="quest-card__art">
        <img
          class="quest-card__image"
          :src="quest.cardImage"
          :alt="quest.title"
          loading="lazy"
          decoding="async"
          fetchpriority="low"
        />
      </div>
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
  gap: 1.1rem;
  min-height: 440px;
  padding: clamp(1.35rem, 2.5vw, 1.7rem);
  border: 1px solid rgba(135, 76, 98, 0.12);
  border-radius: clamp(28px, 4vw, 34px);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 30%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(247, 251, 250, 0.86)),
    rgba(255, 255, 255, 0.78);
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

.quest-card--locked .quest-card__body,
.quest-card--locked .quest-card__button {
  filter: blur(3px);
  opacity: 0.88;
}

.quest-card--ending {
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.4), transparent 28%),
    linear-gradient(180deg, rgba(135, 76, 98, 0.96), rgba(118, 64, 84, 0.92));
  color: #fff8fb;
}

.quest-card--ending .quest-card__button {
  background: var(--color-accent);
  color: #5d4211;
  box-shadow: 0 12px 24px rgba(242, 211, 136, 0.22);
}

.quest-card__body {
  display: grid;
  align-content: start;
  gap: 1.1rem;
}

.quest-card__support-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  padding: 0.42rem 0.72rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 800;
  box-shadow: 0 10px 24px rgba(89, 122, 116, 0.12);
}

.quest-card__support-badge--positive {
  background: rgba(167, 210, 203, 0.92);
  color: #28564f;
}

.quest-card__support-badge--warning {
  background: rgba(242, 211, 136, 0.94);
  color: #755315;
}

.quest-card__support-badge--neutral {
  background: rgba(255, 255, 255, 0.94);
  color: var(--color-primary);
}

.quest-card__art {
  display: block;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  border-radius: calc(var(--radius-lg) - 4px);
  border: 1px solid rgba(135, 76, 98, 0.08);
  background:
    radial-gradient(circle at top center, rgba(242, 211, 136, 0.2), transparent 58%),
    rgba(255, 255, 255, 0.42);
}

.quest-card__copy {
  min-width: 0;
}

.quest-card__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.quest-card__title {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(1.45rem, 2.4vw, 1.95rem);
  line-height: 1.02;
  text-wrap: balance;
}

.quest-card__description {
  margin: 0;
  max-width: none;
  color: var(--color-text-soft);
  line-height: 1.7;
}

.quest-card--ending .quest-card__title,
.quest-card--ending .quest-card__description {
  color: #fff7fb;
}

.quest-card__button {
  margin-top: auto;
  width: 100%;
}
</style>
