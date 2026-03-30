<script setup>
import { computed } from 'vue'
import ProgressBar from '@/components/ProgressBar.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import QuestNarratorPanel from '@/components/quest/QuestNarratorPanel.vue'
import QuestSolutionPanel from '@/components/quest/QuestSolutionPanel.vue'
import QuestThreeMeanLab from '@/components/quest/QuestThreeMeanLab.vue'
import QuestTutorialPanel from '@/components/quest/QuestTutorialPanel.vue'

const props = defineProps({
  quest: {
    type: Object,
    required: true
  },
  scene: {
    type: Object,
    required: true
  },
  currentScene: {
    type: Number,
    required: true
  },
  totalScenes: {
    type: Number,
    required: true
  },
  progressValue: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    required: true
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  isSubmitting: {
    type: Boolean,
    default: false
  },
  nextQuestLabel: {
    type: String,
    default: ''
  },
  narrator: {
    type: Object,
    default: null
  },
  tutorial: {
    type: Object,
    default: null
  },
  solution: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['advance', 'dashboard', 'continue'])

const isFinalScene = computed(() => props.currentScene === props.totalScenes)
const showMeanLab = computed(() => props.scene?.id === 'temple-of-the-mean')
const primaryLabel = computed(() => {
  if (props.isCompleted) {
    return props.nextQuestLabel ? `Continue to ${props.nextQuestLabel}` : 'Return to Dashboard'
  }

  if (props.isSubmitting) {
    return 'Saving Lesson...'
  }

  return isFinalScene.value ? 'Complete Lesson' : 'Next Scene'
})

const primaryAction = computed(() => (props.isCompleted ? 'continue' : 'advance'))
</script>

<template>
  <section class="quest-three-page">
    <article class="quest-three" :class="`quest-three--${scene.tone}`">
      <div class="quest-three__veil quest-three__veil--one"></div>
      <div class="quest-three__veil quest-three__veil--two"></div>

      <header class="quest-three__header">
        <div class="quest-three__header-copy">
          <span class="eyebrow">{{ scene.eyebrow }}</span>
          <p class="quest-three__kicker">{{ scene.kicker }}</p>
          <h1 class="heading-lg quest-three__title">{{ scene.title }}</h1>
          <p class="quest-three__subtitle">{{ quest.subtitle }}</p>
        </div>

        <div class="quest-three__header-meta">
          <StatusBadge :status="status" />
          <div class="quest-three__progress-card">
            <div class="quest-three__progress-copy">
              <strong>Scene {{ currentScene }} of {{ totalScenes }}</strong>
              <span>{{ isCompleted ? 'Lesson completed' : 'Read each scene in order to unlock Quest 4.' }}</span>
            </div>
            <ProgressBar :value="progressValue" label="Quest 3 progress" />
          </div>
        </div>
      </header>

      <div class="quest-three__steps" aria-label="Quest 3 scenes">
        <span
          v-for="step in totalScenes"
          :key="step"
          class="quest-three__step"
          :class="{
            'quest-three__step--active': step === currentScene,
            'quest-three__step--complete': step < currentScene || isCompleted
          }"
        >
          Scene {{ step }}
        </span>
      </div>

      <div class="quest-three__support-grid">
        <QuestNarratorPanel :narrator="narrator" />
        <QuestTutorialPanel :tutorial="tutorial" />
      </div>

      <Transition name="quest-three-scene" mode="out-in">
        <section :key="scene.id" class="quest-three__stage">
          <div class="quest-three__art-panel">
            <div class="quest-three__art-glow"></div>
            <img
              class="quest-three__portrait"
              :class="scene.portraitClass"
              :src="scene.portrait"
              :alt="scene.portraitAlt"
            />
            <p class="quest-three__scene-note">{{ scene.intro }}</p>
          </div>

          <div class="quest-three__content-panel">
            <section class="quest-three__dialogue-card">
              <p class="quest-three__speaker">{{ scene.speaker }}</p>
              <p
                v-for="line in scene.dialogue"
                :key="line"
                class="quest-three__dialogue-line"
                :class="{ 'quest-three__dialogue-line--lead': line.endsWith(':') }"
              >
                {{ line }}
              </p>
            </section>

            <QuestThreeMeanLab v-if="showMeanLab" />

            <div class="quest-three__detail-grid">
              <section class="quest-three__card">
                <p class="quest-three__card-title">{{ scene.conceptTitle }}</p>

                <div v-if="scene.formula" class="quest-three__formula" role="math">
                  <span class="quest-three__formula-label">{{ scene.formula.label }}</span>
                  <span class="quest-three__formula-eq">=</span>
                  <span class="quest-three__fraction" aria-hidden="true">
                    <span class="quest-three__fraction-top">{{ scene.formula.numerator }}</span>
                    <span class="quest-three__fraction-bottom">{{ scene.formula.denominator }}</span>
                  </span>
                </div>

                <ul v-else class="quest-three__list">
                  <li v-for="line in scene.conceptLines" :key="line">{{ line }}</li>
                </ul>
              </section>

              <section class="quest-three__card">
                <p class="quest-three__card-title">{{ scene.example.title }}</p>

                <p v-if="scene.example.data" class="quest-three__example-data">{{ scene.example.data }}</p>

                <div v-if="scene.example.expression" class="quest-three__example-formula" role="math">
                  <span class="quest-three__example-label">{{ scene.example.label }}</span>
                  <div class="quest-three__formula">
                    <span class="quest-three__formula-label">{{ scene.example.expression.label }}</span>
                    <span class="quest-three__formula-eq">=</span>
                    <span class="quest-three__fraction" aria-hidden="true">
                      <span class="quest-three__fraction-top">{{ scene.example.expression.numerator }}</span>
                      <span class="quest-three__fraction-bottom">{{ scene.example.expression.denominator }}</span>
                    </span>
                    <span class="quest-three__formula-eq">=</span>
                    <span class="quest-three__result">{{ scene.example.result }}</span>
                  </div>
                </div>

                <div v-else class="quest-three__example-block">
                  <p v-for="row in scene.example.dataRows || []" :key="row" class="quest-three__example-row">
                    {{ row }}
                  </p>
                  <p v-if="scene.example.result" class="quest-three__result-line">
                    {{ scene.example.label }}: <strong>{{ scene.example.result }}</strong>
                  </p>
                </div>
              </section>
            </div>

            <section class="quest-three__takeaway">
              <p class="quest-three__card-title">{{ scene.takeawayTitle }}</p>
              <p v-for="line in scene.takeawayLines" :key="line" class="quest-three__takeaway-line">
                {{ line }}
              </p>
            </section>

            <section v-if="isCompleted && solution" class="quest-three__solution-card">
              <QuestSolutionPanel :solution="solution" />
            </section>
          </div>
        </section>
      </Transition>

      <footer class="quest-three__footer">
        <button class="button button-ghost" type="button" @click="emit('dashboard')">Return to Dashboard</button>
        <button
          class="button button-primary quest-three__primary"
          type="button"
          :disabled="isSubmitting"
          @click="emit(primaryAction)"
        >
          {{ primaryLabel }}
        </button>
      </footer>
    </article>
  </section>
</template>

<style scoped>
.quest-three-page {
  min-height: calc(100dvh - 7.5rem);
}

.quest-three {
  position: relative;
  overflow: hidden;
  display: grid;
  gap: 1.25rem;
  min-height: calc(100dvh - 7.5rem);
  padding: clamp(1.1rem, 2vw, 1.6rem);
  border-radius: 36px;
  border: 1px solid rgba(255, 255, 255, 0.34);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.56), rgba(247, 251, 250, 0.32)),
    rgba(255, 255, 255, 0.16);
  box-shadow:
    0 24px 54px rgba(44, 32, 37, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.42);
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.quest-three__veil {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.quest-three__veil--one {
  background:
    radial-gradient(circle at top left, rgba(255, 255, 255, 0.38), transparent 30%),
    radial-gradient(circle at bottom right, rgba(167, 210, 203, 0.18), transparent 34%);
}

.quest-three__veil--two {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.06), transparent 28%),
    url('/story-assets/clouds.png') center top / cover no-repeat;
  opacity: 0.28;
}

.quest-three__header,
.quest-three__steps,
.quest-three__support-grid,
.quest-three__stage,
.quest-three__footer {
  position: relative;
  z-index: 1;
}

.quest-three__header {
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(0, 1fr) minmax(260px, 340px);
  align-items: start;
}

.quest-three__kicker {
  margin: 0;
  color: var(--color-primary);
  font-size: 0.82rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-three__title {
  max-width: 16ch;
}

.quest-three__subtitle {
  margin: 0;
  max-width: 44ch;
  color: var(--color-text-soft);
  line-height: 1.7;
}

.quest-three__header-meta {
  display: grid;
  gap: 0.8rem;
  justify-items: end;
}

.quest-three__progress-card {
  width: 100%;
  display: grid;
  gap: 0.8rem;
  padding: 1rem;
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.34);
  background: rgba(255, 255, 255, 0.46);
}

.quest-three__progress-copy {
  display: grid;
  gap: 0.24rem;
}

.quest-three__progress-copy strong {
  color: var(--color-primary);
}

.quest-three__progress-copy span {
  color: var(--color-text-soft);
  font-size: 0.9rem;
  line-height: 1.5;
}

.quest-three__steps {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

.quest-three__support-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.quest-three__step {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 110px;
  padding: 0.55rem 0.95rem;
  border-radius: 999px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.4);
  color: var(--color-text-soft);
  font-size: 0.84rem;
  font-weight: 800;
}

.quest-three__step--active {
  background: rgba(135, 76, 98, 0.92);
  color: #fff8fb;
}

.quest-three__step--complete {
  background: rgba(242, 211, 136, 0.62);
  color: #5a4310;
}

.quest-three__stage {
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(260px, 320px) minmax(0, 1fr);
  align-items: stretch;
}

.quest-three__art-panel,
.quest-three__content-panel,
.quest-three__dialogue-card,
.quest-three__card,
.quest-three__takeaway {
  min-width: 0;
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.54), rgba(247, 251, 250, 0.32)),
    rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(14px) saturate(135%);
  -webkit-backdrop-filter: blur(14px) saturate(135%);
}

.quest-three__art-panel {
  position: relative;
  overflow: hidden;
  display: grid;
  align-content: end;
  justify-items: center;
  gap: 0.9rem;
  padding: 1.15rem;
  background:
    radial-gradient(circle at top center, rgba(242, 211, 136, 0.28), transparent 34%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.5), rgba(247, 251, 250, 0.26)),
    rgba(255, 255, 255, 0.14);
}

.quest-three__art-glow {
  position: absolute;
  inset: -10% auto auto 50%;
  width: 220px;
  height: 220px;
  translate: -50% 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.28);
  filter: blur(10px);
}

.quest-three__portrait {
  position: relative;
  z-index: 1;
  width: min(100%, 220px);
  height: auto;
  object-fit: contain;
}

.quest-three__portrait--mean {
  width: min(100%, 210px);
}

.quest-three__portrait--median {
  width: min(100%, 170px);
}

.quest-three__portrait--mode {
  width: min(100%, 185px);
}

.quest-three__scene-note {
  position: relative;
  z-index: 1;
  margin: 0;
  text-align: center;
  color: var(--color-primary);
  font-family: var(--font-heading);
  font-size: 1.05rem;
  line-height: 1.45;
}

.quest-three__content-panel {
  display: grid;
  gap: 1rem;
  padding: 1.15rem;
}

.quest-three__dialogue-card {
  display: grid;
  gap: 0.55rem;
  padding: 1rem 1.1rem;
}

.quest-three__speaker {
  margin: 0;
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-three__dialogue-line {
  margin: 0;
  color: var(--color-text);
  font-size: clamp(1rem, 1.8vw, 1.12rem);
  line-height: 1.65;
}

.quest-three__dialogue-line--lead {
  color: var(--color-primary);
  font-weight: 900;
}

.quest-three__detail-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.quest-three__card,
.quest-three__takeaway {
  display: grid;
  gap: 0.8rem;
  padding: 1rem 1.1rem;
}

.quest-three__solution-card {
  display: grid;
  padding: 1rem 1.1rem;
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background:
    linear-gradient(180deg, rgba(255, 248, 232, 0.74), rgba(250, 242, 220, 0.48)),
    rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(14px) saturate(135%);
  -webkit-backdrop-filter: blur(14px) saturate(135%);
}

.quest-three__card-title {
  margin: 0;
  color: var(--color-primary);
  font-size: 0.84rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-three__formula,
.quest-three__example-formula {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
}

.quest-three__formula-label,
.quest-three__result {
  font-family: var(--font-heading);
  font-size: 1.2rem;
  color: var(--color-primary);
}

.quest-three__formula-eq {
  font-size: 1.1rem;
  font-weight: 900;
  color: var(--color-text);
}

.quest-three__fraction {
  display: inline-grid;
  min-width: min(100%, 220px);
  text-align: center;
}

.quest-three__fraction-top,
.quest-three__fraction-bottom {
  padding: 0.2rem 0.45rem;
}

.quest-three__fraction-top {
  border-bottom: 2px solid rgba(135, 76, 98, 0.3);
}

.quest-three__list,
.quest-three__example-block {
  display: grid;
  gap: 0.55rem;
}

.quest-three__list {
  margin: 0;
  padding-left: 1.1rem;
  line-height: 1.6;
}

.quest-three__example-label,
.quest-three__example-data,
.quest-three__example-row,
.quest-three__result-line,
.quest-three__takeaway-line {
  margin: 0;
  line-height: 1.65;
}

.quest-three__example-data,
.quest-three__example-row {
  color: var(--color-text);
  font-weight: 800;
}

.quest-three__result-line strong {
  color: var(--color-primary);
}

.quest-three__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.8rem;
}

.quest-three-scene-enter-active,
.quest-three-scene-leave-active {
  transition:
    opacity 220ms ease,
    transform 220ms ease;
}

.quest-three-scene-enter-from,
.quest-three-scene-leave-to {
  opacity: 0;
  transform: translateY(14px) scale(0.99);
}

.quest-three__primary {
  min-width: min(100%, 220px);
}

.quest-three--mean .quest-three__art-glow,
.quest-three--mean .quest-three__step--active {
  background-color: rgba(135, 76, 98, 0.92);
}

.quest-three--median .quest-three__art-glow {
  background: rgba(167, 210, 203, 0.44);
}

.quest-three--mode .quest-three__art-glow {
  background: rgba(242, 211, 136, 0.44);
}

.quest-three--median .quest-three__step--active {
  background: #4f8a78;
}

.quest-three--mode .quest-three__step--active {
  background: #d4a227;
  color: #4d390b;
}

@media (max-width: 900px) {
  .quest-three {
    min-height: auto;
  }

  .quest-three__header,
  .quest-three__support-grid,
  .quest-three__stage,
  .quest-three__detail-grid {
    grid-template-columns: 1fr;
  }

  .quest-three__header-meta {
    justify-items: start;
  }
}

@media (max-width: 640px) {
  .quest-three-page {
    min-height: auto;
  }

  .quest-three {
    padding: 1rem;
    border-radius: 28px;
  }

  .quest-three__footer {
    flex-direction: column;
  }

  .quest-three__primary {
    width: 100%;
  }
}
</style>
