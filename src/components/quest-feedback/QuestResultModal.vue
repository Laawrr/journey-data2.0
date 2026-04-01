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
  props.variant === 'retry' ? 'Keep Going' : 'Chapter Complete'
)
</script>

<template>
  <Teleport to="body">
    <Transition name="quest-result">
      <div v-if="open" class="quest-result" role="dialog" aria-modal="true" @click.self="emit('secondary')">
        <div class="quest-result__scrim"></div>
        <section class="quest-result__panel page-card section-card stack-md" :class="`quest-result__panel--${variant}`">
          <div class="quest-result__top">
            <div class="quest-result__copy">
              <span class="eyebrow quest-result__eyebrow">{{ eyebrowLabel }}</span>
              <h2 class="heading-md quest-result__title">{{ title }}</h2>
            </div>
          </div>

          <p class="text-soft quest-result__message">{{ message }}</p>

          <div class="pill-row quest-result__actions">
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
  </Teleport>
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
  gap: 0.9rem;
  align-items: start;
}

.quest-result__copy {
  display: grid;
  gap: 0.8rem;
  min-width: 0;
}

.quest-result__eyebrow {
  display: inline-flex;
  align-items: center;
  width: min(100%, 34rem);
  min-height: 2.5rem;
  padding: 0.5rem 1.15rem;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(242, 211, 136, 0.3), rgba(242, 211, 136, 0.62));
  color: #9b5874;
  letter-spacing: 0.09em;
  box-sizing: border-box;
}

.quest-result__panel--success .quest-result__eyebrow {
  background: linear-gradient(90deg, rgba(135, 76, 98, 0.14), rgba(135, 76, 98, 0.24));
  color: var(--color-primary);
}

.quest-result__title {
  margin: 0;
  line-height: 1.05;
}

.quest-result__message {
  margin: 0;
  max-width: 44ch;
  line-height: 1.7;
}

.quest-result__actions {
  justify-content: flex-start;
  align-items: center;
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
  .quest-result__eyebrow {
    width: 100%;
  }

  .quest-result__actions {
    justify-content: stretch;
  }

  .quest-result__actions :deep(.button) {
    flex: 1 1 100%;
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
