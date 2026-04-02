<script setup>
import { computed, ref, watch } from 'vue'
import QuestLabelCapsule from '@/components/QuestLabelCapsule.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import QuestFloatingNarration from '@/components/quest/QuestFloatingNarration.vue'
import QuestThreeMeanLab from '@/components/quest/QuestThreeMeanLab.vue'
import QuestThreeMedianLab from '@/components/quest/QuestThreeMedianLab.vue'
import QuestThreeModeLab from '@/components/quest/QuestThreeModeLab.vue'

const props = defineProps({
  quest: {
    type: Object,
    required: true
  },
  scene: {
    type: Object,
    required: true
  },
  scenes: {
    type: Array,
    default: () => []
  },
  currentScene: {
    type: Number,
    required: true
  },
  totalScenes: {
    type: Number,
    required: true
  },
  readScenesCount: {
    type: Number,
    default: 0
  },
  attempts: {
    type: Number,
    default: 0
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
  }
})

const emit = defineEmits(['advance', 'back', 'finish', 'dashboard', 'continue'])
const questThreePageRef = ref(null)
const narrationPanelOpen = ref(false)

watch(
  () => props.currentScene,
  () => {
    narrationPanelOpen.value = false
  }
)

const isFinalScene = computed(() => props.currentScene === props.totalScenes)
const showMeanLab = computed(() => props.scene?.interactive?.type === 'mean-lab')
const showMedianLab = computed(() => props.scene?.interactive?.type === 'median-lab')
const showModeLab = computed(() => props.scene?.interactive?.type === 'mode-lab')
const canGoBack = computed(() => props.currentScene > 1)
const hideConceptBlock = computed(() =>
  ['hall-of-median', 'chamber-of-the-mode'].includes(props.scene?.id || '')
)
const showStandaloneFormula = computed(
  () => Boolean(props.scene?.formula) && props.scene?.id !== 'temple-of-the-mean'
)
const hasConceptBlock = computed(
  () =>
    !hideConceptBlock.value && (showStandaloneFormula.value || Boolean(props.scene?.conceptLines?.length))
)
const showDefinitionBlocks = computed(() => Boolean(props.scene?.definitionBlocks?.length))
const completedSceneCount = computed(() =>
  props.isCompleted ? props.totalScenes : props.readScenesCount
)
const sceneFocusLabel = computed(() => {
  const title = String(props.scene?.title || '')
  return title.replace(/^The\s+(Temple|Hall|Chamber)\s+of\s+(the\s+)?/i, '').trim() || 'Lesson'
})
const primaryLabel = computed(() => {
  if (props.isSubmitting) {
    return 'Saving Scene...'
  }

  if (!isFinalScene.value) {
    return 'Next'
  }

  if (props.isCompleted) {
    return props.nextQuestLabel ? `Continue to ${props.nextQuestLabel}` : 'Back to Quest Map'
  }

  return 'Finish'
})
const primaryTone = computed(() => (isFinalScene.value ? 'button-accent' : 'button-primary'))
const primaryAction = computed(() => {
  if (!isFinalScene.value) {
    return 'advance'
  }

  return props.isCompleted ? 'continue' : 'finish'
})

function isWorkedExampleHighlight(line = '') {
  const normalizedLine = String(line || '').trim()
  return ['Mean =', 'Final Answer:', 'Mode:'].some((prefix) => normalizedLine.startsWith(prefix))
}

function isWorkedExampleMath(line = '') {
  const normalizedLine = String(line || '').trim()
  return /\d/.test(normalizedLine) && /[=+\-/]/.test(normalizedLine)
}

function isFractionLine(line) {
  return Boolean(line && typeof line === 'object' && line.type === 'fraction')
}
</script>

<template>
  <section
    ref="questThreePageRef"
    class="page-grid quest-three-page quest-three-page--with-read-fab"
    :class="`quest-three-page--${scene.tone || 'mean'}`"
    :data-quest-id="'quest-3'"
  >
    <section class="page-card section-card split-layout quest-three__hero animate-fade-up" style="--delay: 0.02s">
      <div class="quest-three__hero-copy">
        <div class="quest-three__hero-topline">
          <QuestLabelCapsule label="Quest 3" />
          <span class="quest-three__scene-pill">Scene {{ currentScene }} of {{ totalScenes }}</span>
        </div>

        <div class="stack-sm">
          <h1 class="heading-lg quest-three__title">{{ scene.title }}</h1>
          <p class="quest-three__subtitle">{{ scene.intro }}</p>
          <p class="quest-three__description">{{ quest.subtitle }}</p>
        </div>

        <div class="quest-three__hero-meta" aria-label="Scene overview">
          <p><span>Focus</span><strong>{{ sceneFocusLabel }}</strong></p>
          <p><span>Guide</span><strong>{{ scene.speaker }}</strong></p>
          <p><span>Progress</span><strong>{{ completedSceneCount }}/{{ totalScenes }} read</strong></p>
        </div>

        <div class="quest-three__progress">
          <span class="quest-three__progress-label">Quest Progress</span>
          <ProgressBar :value="progressValue" label="Progress through this quest" />
        </div>
      </div>

      <div class="quest-three__hero-side">
        <div class="quest-three__art-stage" aria-hidden="true">
          <img v-if="quest.cardImage" class="quest-three__banner" :src="quest.cardImage" :alt="quest.title" />
          <div class="quest-three__art-overlay"></div>
        </div>
      </div>
    </section>

    <section class="page-card section-card quest-three__lesson animate-fade-up" style="--delay: 0.08s">
      <div class="quest-scene-bg quest-scene-bg--q3" aria-hidden="true">
        <img
          src="/story-assets/wise_mean.png"
          class="quest-scene-bg__img quest-scene-bg__img--right"
          alt=""
          loading="lazy"
          decoding="async"
        />
        <img
          src="/story-assets/balanced_median.png"
          class="quest-scene-bg__img quest-scene-bg__img--left"
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div class="quest-scene-bg__clouds"></div>
      </div>
      <div class="quest-three__lesson-shell">
        <div class="quest-three__flow">
          <section class="quest-three__section">
            <div class="quest-three__dialogue">
              <p
                v-for="line in scene.dialogue"
                :key="line"
                class="quest-three__dialogue-line"
                :class="{ 'quest-three__dialogue-line--lead': line.endsWith(':') }"
              >
                {{ line }}
              </p>
            </div>
          </section>

          <section class="quest-three__section">
            <article class="quest-three__surface quest-three__surface--lesson-main">
              <div v-if="showDefinitionBlocks" class="quest-three__definitions">
                <article
                  v-for="block in scene.definitionBlocks"
                  :key="block.title"
                  class="quest-three__example-step quest-three__definition-card"
                >
                  <p class="quest-three__example-step-title">{{ block.title }}</p>
                  <p v-for="(line, lineIndex) in block.lines" :key="lineIndex" class="quest-three__definition-card-line">
                    {{ line }}
                  </p>
                </article>
              </div>

              <div v-if="hasConceptBlock" class="quest-three__lesson-block">
                <p class="quest-three__surface-label">{{ scene.conceptTitle }}</p>

                <div v-if="showStandaloneFormula" class="quest-three__formula-card">
                  <div class="quest-three__formula" role="math">
                    <span class="quest-three__formula-label">{{ scene.formula.label }}</span>
                    <span class="quest-three__formula-eq">=</span>
                    <span class="quest-three__fraction" aria-hidden="true">
                      <span class="quest-three__fraction-top">{{ scene.formula.numerator }}</span>
                      <span class="quest-three__fraction-bottom">{{ scene.formula.denominator }}</span>
                    </span>
                  </div>
                  <p class="quest-three__formula-note">
                    Add every value first, then divide by how many values appear in the set.
                  </p>
                </div>

                <ul v-else class="quest-three__list">
                  <li v-for="line in scene.conceptLines" :key="line">{{ line }}</li>
                </ul>
              </div>

              <div class="quest-three__lesson-block quest-three__lesson-block--example">
                <div class="quest-three__example-wrap">
                  <p v-if="scene.example.prompt" class="quest-three__example-prompt">{{ scene.example.prompt }}</p>

                  <div v-if="scene.example.steps?.length" class="quest-three__example-steps">
                    <article v-for="step in scene.example.steps" :key="step.title" class="quest-three__example-step">
                      <p class="quest-three__example-step-title">{{ step.title }}</p>
                      <template v-for="(line, lineIndex) in step.lines || []" :key="`${step.title}-${lineIndex}`">
                        <div v-if="isFractionLine(line)" class="quest-three__example-fraction-wrap" role="math">
                          <span v-if="line.prefix" class="quest-three__formula-eq">{{ line.prefix }}</span>
                          <span v-if="line.label" class="quest-three__formula-label">{{ line.label }}</span>
                          <span v-if="line.label" class="quest-three__formula-eq">=</span>
                          <span class="quest-three__fraction" aria-hidden="true">
                            <span class="quest-three__fraction-top">{{ line.numerator }}</span>
                            <span class="quest-three__fraction-bottom">{{ line.denominator }}</span>
                          </span>
                        </div>
                        <p
                          v-else
                          class="quest-three__example-step-line"
                          :class="{
                            'quest-three__example-step-line--math': isWorkedExampleMath(line),
                            'quest-three__example-step-line--answer': isWorkedExampleHighlight(line)
                          }"
                        >
                          {{ line }}
                        </p>
                      </template>
                    </article>
                  </div>

                  <p v-else-if="scene.example.data" class="quest-three__example-data">{{ scene.example.data }}</p>

                  <div v-if="scene.example.expression" class="quest-three__example-surface">
                    <span class="quest-three__example-label">{{ scene.example.label }}</span>
                    <div class="quest-three__example-formula" role="math">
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
                </div>
              </div>
            </article>
          </section>

          <section v-if="showMeanLab" class="quest-three__section quest-three__section--lab">
            <QuestThreeMeanLab :interactive="scene.interactive" />
          </section>

          <section v-if="showMedianLab" class="quest-three__section quest-three__section--lab">
            <QuestThreeMedianLab :interactive="scene.interactive" />
          </section>

          <section v-if="showModeLab" class="quest-three__section quest-three__section--lab">
            <QuestThreeModeLab :interactive="scene.interactive" />
          </section>

          <section class="quest-three__section">
            <p class="quest-three__surface-label">{{ scene.takeawayTitle }}</p>

            <div class="quest-three__takeaway">
              <p v-for="line in scene.takeawayLines" :key="line" class="quest-three__takeaway-line">
                {{ line }}
              </p>
            </div>
          </section>

        </div>
      </div>
    </section>

    <QuestFloatingNarration v-model:panel-open="narrationPanelOpen" :content-ref="questThreePageRef" :page-title="scene.title" />

    <section class="page-card section-card quest-three__footer animate-fade-up" style="--delay: 0.14s">
      <div class="quest-three__footer-shell">
        <button class="button button-ghost quest-three__dashboard-button" type="button" @click="emit('dashboard')">
          Back to Quest Map
        </button>

        <div class="quest-three__nav-actions" :class="{ 'quest-three__nav-actions--single': !canGoBack }">
          <button
            v-if="canGoBack"
            class="button button-secondary"
            type="button"
            :disabled="isSubmitting"
            @click="emit('back')"
          >
            Back
          </button>

          <button
            class="button quest-three__primary"
            :class="primaryTone"
            type="button"
            :disabled="isSubmitting"
            @click="emit(primaryAction)"
          >
            {{ primaryLabel }}
          </button>
        </div>
      </div>
    </section>
  </section>
</template>

<style scoped>
.quest-three-page {
  --quest-three-accent: rgba(242, 211, 136, 0.26);
  --quest-three-accent-soft: rgba(255, 248, 229, 0.88);
  --quest-three-accent-line: rgba(242, 211, 136, 0.5);
  gap: 1.5rem;
}

.quest-three-page--with-read-fab {
  padding-bottom: max(5.75rem, calc(env(safe-area-inset-bottom) + 4.25rem));
}

.quest-three-page--median {
  --quest-three-accent: rgba(167, 210, 203, 0.28);
  --quest-three-accent-soft: rgba(231, 246, 242, 0.9);
  --quest-three-accent-line: rgba(94, 167, 153, 0.42);
}

.quest-three-page--mode {
  --quest-three-accent: rgba(135, 76, 98, 0.18);
  --quest-three-accent-soft: rgba(251, 242, 246, 0.92);
  --quest-three-accent-line: rgba(135, 76, 98, 0.3);
}

.quest-three__hero {
  position: relative;
  overflow: hidden;
  align-items: stretch;
  background:
    radial-gradient(circle at top right, var(--quest-three-accent), transparent 26%),
    radial-gradient(circle at bottom left, rgba(167, 210, 203, 0.18), transparent 30%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(247, 251, 250, 0.88)),
    rgba(255, 255, 255, 0.7);
}

.quest-three__hero::after {
  content: '';
  position: absolute;
  inset: auto -48px -54px auto;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: var(--quest-three-accent);
}

.quest-three__hero-copy,
.quest-three__hero-side {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.quest-three__hero-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.35rem;
}

.quest-three__hero-topline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
}

.quest-three__scene-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.25rem;
  padding: 0.48rem 1rem;
  border-radius: 999px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.78);
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-three__title {
  max-width: 12ch;
  margin: 0;
  line-height: 0.98;
  text-wrap: balance;
}

.quest-three__subtitle,
.quest-three__description {
  margin: 0;
  max-width: 52ch;
  line-height: 1.75;
}

.quest-three__subtitle {
  color: var(--color-text);
  font-size: clamp(1.04rem, 1.95vw, 1.22rem);
}

.quest-three__description {
  color: var(--color-text-soft);
}

.quest-three__hero-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem 1rem;
}

.quest-three__hero-meta p {
  margin: 0;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  color: var(--color-text-soft);
  line-height: 1.6;
}

.quest-three__hero-meta span {
  font-size: 0.76rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-three__hero-meta strong {
  color: var(--color-primary);
}

.quest-three__progress {
  display: grid;
  gap: 0.5rem;
}

.quest-three__progress-label {
  color: var(--color-primary);
  font-size: 0.76rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-three__art-stage {
  position: relative;
  min-height: clamp(230px, 30vw, 340px);
  overflow: hidden;
  border-radius: clamp(26px, 3vw, 34px);
  border: 1px solid rgba(135, 76, 98, 0.08);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.76)),
    rgba(255, 255, 255, 0.58);
  box-shadow: 0 18px 34px rgba(89, 122, 116, 0.1);
}

.quest-three__banner {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.quest-three__art-overlay {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.04), rgba(247, 251, 250, 0.66) 76%),
    radial-gradient(circle at center, var(--quest-three-accent), transparent 42%);
}

.quest-three__lesson {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: #e0d8ff;
  padding-bottom: clamp(140px, 20%, 220px) !important;
}
.quest-three__lesson::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: radial-gradient(ellipse at top right, rgba(255, 255, 255, 0.32) 0%, transparent 52%);
}
.quest-scene-bg--q3 {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  border-radius: inherit;
}
.quest-scene-bg--q3 .quest-scene-bg__img {
  position: absolute;
  bottom: 0;
  width: auto;
  height: clamp(200px, 42%, 340px);
  object-fit: contain;
  object-position: bottom;
  opacity: 0.88;
  filter: drop-shadow(0 8px 24px rgba(0, 0, 0, 0.1));
  /* Fade out artwork toward the top so it never competes with text */
  -webkit-mask-image: linear-gradient(
    to top,
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 1) 60%,
    rgba(0, 0, 0, 0) 100%
  );
  mask-image: linear-gradient(
    to top,
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 1) 60%,
    rgba(0, 0, 0, 0) 100%
  );
}
.quest-scene-bg--q3 .quest-scene-bg__img--left {
  left: clamp(-60px, -4vw, -10px);
}
.quest-scene-bg--q3 .quest-scene-bg__img--right {
  right: clamp(-60px, -4vw, -10px);
}
.quest-scene-bg--q3 .quest-scene-bg__clouds {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: clamp(60px, 13%, 95px);
  background:
    url('/story-assets/clouds.png') -10px bottom / auto 100% no-repeat,
    url('/story-assets/clouds.png') calc(100% + 10px) bottom / auto 100% no-repeat;
  opacity: 0.52;
}

@supports not (mask-image: linear-gradient(to top, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0))) {
  .quest-scene-bg--q3 .quest-scene-bg__img {
    height: clamp(170px, 36%, 280px);
    opacity: 0.7;
  }
}
/* Make SummaryCard/lesson cards transparent — inner cards keep their own bg */
.quest-three__lesson :deep(.summary-card),
.quest-three__lesson :deep([class*='summary-card']) {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
@media (max-width: 640px) {
  .quest-scene-bg--q3 .quest-scene-bg__img {
    height: clamp(95px, 25vw, 155px);
  }
  .quest-three__lesson {
    padding-bottom: clamp(100px, 25vw, 165px) !important;
  }
}

.quest-three__lesson-shell {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 1.25rem;
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  padding-inline: 0;
}

.quest-three__flow {
  display: grid;
  gap: 0;
}

.quest-three__section {
  display: grid;
  gap: 1rem;
  width: 100%;
  padding-block: 1.45rem;
}

.quest-three__section:first-child {
  padding-top: 0.1rem;
}

.quest-three__section + .quest-three__section {
  border-top: 1px solid rgba(135, 76, 98, 0.08);
}

.quest-three__surface {
  display: grid;
  gap: 0.95rem;
  padding: 1rem;
  border-radius: calc(var(--radius-lg) + 2px);
  border: 1px solid rgba(135, 76, 98, 0.08);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.82)),
    rgba(255, 255, 255, 0.76);
  box-shadow: 0 14px 30px rgba(89, 122, 116, 0.08);
}

.quest-three__surface--accent {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(255, 248, 229, 0.86)),
    rgba(255, 255, 255, 0.78);
}

.quest-three__surface--lesson-main {
  gap: 1.1rem;
}

.quest-three__lesson-block {
  display: grid;
  gap: 0.85rem;
}

.quest-three__lesson-block--example {
  padding-top: 0.4rem;
}

.quest-three__definitions {
  display: grid;
  gap: 1rem;
  width: 100%;
  max-width: min(42rem, 100%);
  margin-inline: auto;
  justify-items: stretch;
}

.quest-three__definition-card .quest-three__definition-card-line {
  margin: 0;
  line-height: 1.7;
  color: var(--color-text);
  text-align: left;
  justify-self: stretch;
  width: 100%;
  max-width: none;
}

.quest-three__surface-label {
  margin: 0;
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-three__dialogue,
.quest-three__takeaway,
.quest-three__example-block {
  display: grid;
  gap: 0.8rem;
}

.quest-three__dialogue-line,
.quest-three__example-data,
.quest-three__example-row,
.quest-three__example-prompt,
.quest-three__result-line,
.quest-three__takeaway-line {
  margin: 0;
  line-height: 1.7;
}

.quest-three__dialogue-line--lead {
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-three__dialogue-line:not(.quest-three__dialogue-line--lead) {
  padding-left: 1rem;
  border-left: 3px solid var(--quest-three-accent-line);
}

.quest-three__example-prompt {
  color: var(--color-primary);
  font-family: var(--font-heading);
  font-size: clamp(1.12rem, 2vw, 1.35rem);
  line-height: 1.45;
  text-align: center;
  max-width: 52ch;
  margin-inline: auto;
}

.quest-three__example-wrap {
  width: 100%;
  max-width: 60rem;
  margin-inline: auto;
  display: grid;
  gap: 0.85rem;
}

.quest-three__example-steps {
  display: grid;
  gap: 0.85rem;
  width: 100%;
}

.quest-three__example-step {
  position: relative;
  display: grid;
  gap: 0.55rem;
  width: 100%;
  padding: 0.95rem 1rem 0.95rem 1.15rem;
  border-radius: 20px;
  border: 1px solid rgba(135, 76, 98, 0.08);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(248, 252, 250, 0.84)),
    rgba(255, 255, 255, 0.82);
  box-shadow: 0 12px 22px rgba(89, 122, 116, 0.07);
}

.quest-three__example-step::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 5px;
  border-radius: 20px 0 0 20px;
  background: linear-gradient(180deg, var(--quest-three-accent-line), rgba(167, 210, 203, 0.72));
}

.quest-three__example-step-title,
.quest-three__example-step-line {
  margin: 0;
}

.quest-three__example-step-title {
  color: var(--color-primary);
  font-weight: 900;
}

.quest-three__example-step-line {
  color: var(--color-text);
  width: fit-content;
  max-width: 100%;
  justify-self: center;
  text-align: center;
}

.quest-three__example-step-line--math,
.quest-three__example-step-line--answer {
  width: fit-content;
  max-width: min(100%, 36rem);
  justify-self: center;
  padding: 0.3rem 0.55rem;
}

.quest-three__example-step-line--math {
  font-family: var(--font-heading);
  font-size: clamp(1rem, 1.9vw, 1.12rem);
}

.quest-three__example-step-line--answer {
  color: var(--color-primary);
  font-weight: 900;
}

.quest-three__example-fraction-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
  max-width: min(100%, 36rem);
  justify-self: center;
  gap: 0.45rem;
  padding: 0.26rem 0.5rem;
  background: rgba(255, 255, 255, 0.55);
}

.quest-three__example-fraction-wrap .quest-three__fraction {
  min-width: min(100%, 250px);
}

.quest-three__example-data,
.quest-three__example-row {
  color: var(--color-text);
  font-weight: 800;
}

.quest-three__formula-card,
.quest-three__example-surface {
  display: grid;
  gap: 0.85rem;
  padding: 1rem;
  border-radius: 24px;
  border: 1px solid rgba(135, 76, 98, 0.08);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.9), var(--quest-three-accent-soft)),
    rgba(255, 255, 255, 0.84);
}

.quest-three__formula,
.quest-three__example-formula {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
}

.quest-three__formula {
  justify-content: center;
  padding: 1rem;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(135, 76, 98, 0.08);
}

.quest-three__formula-label,
.quest-three__result {
  font-family: var(--font-heading);
  font-size: clamp(1.2rem, 2vw, 1.4rem);
  color: var(--color-primary);
}

.quest-three__formula-eq {
  font-size: 1.1rem;
  font-weight: 900;
  color: var(--color-text);
}

.quest-three__fraction {
  display: inline-grid;
  min-width: min(100%, 240px);
  text-align: center;
}

.quest-three__fraction-top,
.quest-three__fraction-bottom {
  padding: 0.25rem 0.5rem;
}

.quest-three__fraction-top {
  border-bottom: 2px solid rgba(135, 76, 98, 0.26);
}

.quest-three__formula-note,
.quest-three__example-label {
  margin: 0;
}

.quest-three__formula-note {
  color: var(--color-text-soft);
}

.quest-three__example-label {
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-three__list {
  margin: 0;
  padding-left: 1.1rem;
  display: grid;
  gap: 0.75rem;
  line-height: 1.6;
}

.quest-three__list li {
  position: relative;
  padding-left: 0.3rem;
}

.quest-three__list li::before {
  content: '';
  position: absolute;
  left: -1rem;
  top: 0.55rem;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--quest-three-accent-line);
}

.quest-three__example-data {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  max-width: 100%;
  padding: 0.7rem 0.95rem;
  border-radius: 999px;
  border: 1px solid rgba(135, 76, 98, 0.08);
  background: rgba(255, 255, 255, 0.78);
  font-family: var(--font-heading);
  font-size: 1.08rem;
}

.quest-three__example-row {
  padding: 0.9rem 1rem;
  border-radius: 18px;
  border: 1px solid rgba(135, 76, 98, 0.08);
  background: rgba(255, 255, 255, 0.78);
}

.quest-three__result-line {
  padding: 0.9rem 1rem;
  border-radius: 18px;
  background: var(--quest-three-accent-soft);
  border: 1px solid rgba(135, 76, 98, 0.08);
}

.quest-three__result-line strong {
  color: var(--color-primary);
}

.quest-three__takeaway-line {
  padding-left: 1rem;
  border-left: 4px solid var(--quest-three-accent-line);
}

.quest-three__footer {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.84)),
    rgba(255, 255, 255, 0.78);
}

.quest-three__footer-shell {
  display: grid;
  gap: 1rem 1.2rem;
  align-items: center;
  grid-template-columns: minmax(0, 1fr) auto;
  width: 100%;
  max-width: 920px;
  margin: 0 auto;
}

.quest-three__nav-actions {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(140px, auto);
  justify-content: end;
  align-items: center;
  gap: 0.75rem;
}

.quest-three__nav-actions--single {
  grid-auto-columns: minmax(180px, auto);
}

.quest-three__primary {
  min-width: min(100%, 180px);
}

@media (max-width: 760px) {
  .quest-three__art-stage {
    min-height: 220px;
  }

  .quest-three__footer-shell {
    grid-template-columns: 1fr;
  }

  .quest-three__dashboard-button {
    width: 100%;
  }

  .quest-three__nav-actions {
    width: 100%;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-flow: unset;
    grid-auto-columns: unset;
  }

  .quest-three__nav-actions--single {
    grid-template-columns: 1fr;
  }

  .quest-three__nav-actions .button {
    width: 100%;
  }
}

@media (max-width: 640px) {
  .quest-three__title {
    max-width: 100%;
  }

  .quest-three__art-stage {
    min-height: 180px;
  }

  .quest-three__formula-card,
  .quest-three__example-surface,
  .quest-three__surface {
    padding: 0.95rem;
  }

  .quest-three__formula {
    justify-content: flex-start;
  }

  .quest-three__example-fraction-wrap {
    justify-content: flex-start;
    width: 100%;
    justify-self: stretch;
  }

  .quest-three__example-step-line--math,
  .quest-three__example-step-line--answer {
    width: 100%;
    max-width: 100%;
    justify-self: stretch;
  }
}
</style>
