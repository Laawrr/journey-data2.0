<script setup>
import { computed } from 'vue'
import SummaryCard from '@/components/SummaryCard.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  questLabel: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: 'Read the chapter, then open the next task.'
  },
  questionCount: {
    type: Number,
    default: 0
  },
  formatLabel: {
    type: String,
    default: 'Guided questions'
  },
  reminder: {
    type: String,
    default: ''
  },
  hasSavedProgress: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['open', 'close', 'start'])

const questionLabel = computed(() =>
  `${props.questionCount} question${props.questionCount === 1 ? '' : 's'}`
)
</script>

<template>
  <div class="quiz-launcher stack-md">
    <SummaryCard
      title="Next Story Questions"
      :description="subtitle"
      tone="secondary"
    >
      <div class="quiz-launcher__intro">
        <div class="quiz-launcher__detail-grid" aria-label="Task details">
          <article class="quiz-launcher__detail-card">
            <span>Questions</span>
            <strong>{{ questionLabel }}</strong>
          </article>
          <article class="quiz-launcher__detail-card">
            <span>Format</span>
            <strong>{{ formatLabel }}</strong>
          </article>
        </div>

        <p v-if="reminder" class="text-soft quiz-launcher__reminder">
          {{ reminder }}
        </p>
        <p v-if="hasSavedProgress" class="quiz-launcher__saved">
          Your answers are still here. Open the task when you are ready.
        </p>

        <button class="button button-primary" type="button" @click="emit('open')">
          Open Task
        </button>
      </div>
    </SummaryCard>

    <Transition name="quiz-launcher-modal">
      <div
        v-if="open"
        class="quiz-launcher__modal"
        role="dialog"
        aria-modal="true"
        @click.self="emit('close')"
      >
        <div class="quiz-launcher__scrim"></div>

        <section class="quiz-launcher__panel page-card section-card stack-md">
          <div class="stack-sm">
            <span class="eyebrow">{{ questLabel || 'Chapter Task' }}</span>
            <h2 class="heading-md">Ready for the next questions?</h2>
            <p class="text-soft">{{ subtitle }}</p>
          </div>

          <div class="quiz-launcher__detail-grid" aria-label="Task details">
            <article class="quiz-launcher__detail-card">
              <span>Questions</span>
              <strong>{{ questionLabel }}</strong>
            </article>
            <article class="quiz-launcher__detail-card">
              <span>Format</span>
              <strong>{{ formatLabel }}</strong>
            </article>
          </div>

          <p v-if="reminder" class="text-soft quiz-launcher__reminder">
            {{ reminder }}
          </p>
          <p v-if="hasSavedProgress" class="quiz-launcher__saved">
            Your answers are still here. Begin when you want to continue.
          </p>

          <div class="pill-row">
            <button class="button button-accent" type="button" @click="emit('start')">
              Start Questions
            </button>
            <button class="button button-ghost" type="button" @click="emit('close')">
              Not Yet
            </button>
          </div>
        </section>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.quiz-launcher__intro {
  display: grid;
  gap: 1rem;
}

.quiz-launcher__detail-grid {
  display: grid;
  gap: 0.85rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.quiz-launcher__detail-card {
  display: grid;
  gap: 0.35rem;
  padding: 0.95rem 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.08);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.8)),
    rgba(255, 255, 255, 0.78);
}

.quiz-launcher__detail-card span {
  color: var(--color-text-soft);
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quiz-launcher__detail-card strong {
  color: var(--color-primary);
  line-height: 1.35;
}

.quiz-launcher__reminder,
.quiz-launcher__saved {
  margin: 0;
  line-height: 1.7;
}

.quiz-launcher__saved {
  color: var(--color-primary);
  font-weight: 700;
}

.quiz-launcher__modal {
  position: fixed;
  inset: 0;
  z-index: 68;
  display: grid;
  place-items: center;
  padding: 1rem;
}

.quiz-launcher__scrim {
  position: absolute;
  inset: 0;
  background: rgba(31, 25, 30, 0.3);
  backdrop-filter: blur(8px);
}

.quiz-launcher__panel {
  position: relative;
  width: min(560px, 100%);
  max-height: min(88vh, 40rem);
  overflow-x: hidden;
  overflow-y: auto;
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.16), transparent 34%),
    rgba(247, 251, 250, 0.98);
}

.quiz-launcher-modal-enter-active,
.quiz-launcher-modal-leave-active {
  transition: opacity 220ms ease;
}

.quiz-launcher-modal-enter-active .quiz-launcher__panel,
.quiz-launcher-modal-leave-active .quiz-launcher__panel {
  transition:
    opacity 220ms ease,
    transform 220ms ease;
}

.quiz-launcher-modal-enter-from,
.quiz-launcher-modal-leave-to {
  opacity: 0;
}

.quiz-launcher-modal-enter-from .quiz-launcher__panel,
.quiz-launcher-modal-leave-to .quiz-launcher__panel {
  opacity: 0;
  transform: scale(0.96) translateY(10px);
}

@media (max-width: 640px) {
  .quiz-launcher__detail-grid {
    grid-template-columns: 1fr;
  }

  .quiz-launcher__panel :deep(.pill-row) {
    justify-content: stretch;
  }

  .quiz-launcher__panel :deep(.pill-row > *) {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .quiz-launcher-modal-enter-active,
  .quiz-launcher-modal-leave-active,
  .quiz-launcher-modal-enter-active .quiz-launcher__panel,
  .quiz-launcher-modal-leave-active .quiz-launcher__panel {
    transition: none !important;
  }
}
</style>
