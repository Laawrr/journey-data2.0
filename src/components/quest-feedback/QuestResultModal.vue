<script setup>
import { computed } from 'vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  variant: {
    type: String,
    default: 'success'
  },
  title: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: ''
  },
  primaryLabel: {
    type: String,
    default: 'Continue'
  },
  secondaryLabel: {
    type: String,
    default: 'Close'
  }
})

const emit = defineEmits(['primary', 'secondary'])

const eyebrowLabel = computed(() =>
  props.variant === 'retry' ? 'Try Again, Data Explorer' : 'Quest Cleared'
)

const badgeLabel = computed(() => (props.variant === 'retry' ? 'TRY' : 'OK'))
</script>

<template>
  <Transition name="quest-result">
    <div v-if="open" class="quest-result" role="dialog" aria-modal="true" @click.self="emit('secondary')">
      <div class="quest-result__scrim"></div>
      <section class="quest-result__panel page-card section-card stack-md" :class="`quest-result__panel--${variant}`">
        <div class="quest-result__top">
          <div class="quest-result__mark">{{ badgeLabel }}</div>
          <div class="stack-sm">
            <span class="eyebrow">{{ eyebrowLabel }}</span>
            <h2 class="heading-md">{{ title }}</h2>
          </div>
        </div>

        <p class="text-soft quest-result__message">{{ message }}</p>

        <div class="pill-row">
          <button class="button button-accent" type="button" @click="emit('primary')">
            {{ primaryLabel }}
          </button>
          <button class="button button-ghost" type="button" @click="emit('secondary')">
            {{ secondaryLabel }}
          </button>
        </div>
      </section>
    </div>
  </Transition>
</template>

<style scoped>
.quest-result {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: center;
  padding: 1rem;
}

.quest-result__scrim {
  position: absolute;
  inset: 0;
  background: rgba(31, 25, 30, 0.34);
  backdrop-filter: blur(8px);
}

.quest-result__panel {
  position: relative;
  width: min(560px, 100%);
  max-height: min(88vh, 42rem);
  overflow-x: hidden;
  overflow-y: auto;
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 32%),
    rgba(247, 251, 250, 0.98);
}

.quest-result__panel--success {
  border-color: rgba(79, 138, 120, 0.2);
}

.quest-result__panel--retry {
  border-color: rgba(173, 123, 47, 0.24);
}

.quest-result__top {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 1rem;
  align-items: center;
}

.quest-result__mark {
  display: inline-grid;
  place-items: center;
  width: 68px;
  height: 68px;
  border-radius: 24px;
  background: linear-gradient(180deg, var(--color-primary), #6f3f55);
  color: #fff;
  font-family: var(--font-heading);
  font-size: 1rem;
  font-weight: 900;
  box-shadow: 0 16px 28px rgba(135, 76, 98, 0.2);
}

.quest-result__panel--retry .quest-result__mark {
  background: linear-gradient(180deg, var(--color-accent), #dfbc5f);
  color: #5b4311;
  box-shadow: 0 16px 28px rgba(242, 211, 136, 0.24);
}

.quest-result__message {
  margin: 0;
  line-height: 1.7;
}

.quest-result-enter-active,
.quest-result-leave-active {
  transition: opacity 220ms ease;
}

.quest-result-enter-active .quest-result__panel,
.quest-result-leave-active .quest-result__panel {
  transition:
    opacity 220ms ease,
    transform 220ms ease;
}

.quest-result-enter-from,
.quest-result-leave-to {
  opacity: 0;
}

.quest-result-enter-from .quest-result__panel,
.quest-result-leave-to .quest-result__panel {
  opacity: 0;
  transform: scale(0.95) translateY(8px);
}

@media (max-width: 640px) {
  .quest-result__top {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
  }

  .quest-result__panel :deep(.pill-row) {
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .quest-result-enter-active,
  .quest-result-leave-active,
  .quest-result-enter-active .quest-result__panel,
  .quest-result-leave-active .quest-result__panel {
    transition: none !important;
  }
}
</style>
