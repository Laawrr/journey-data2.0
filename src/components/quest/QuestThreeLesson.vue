<script setup>
import { computed } from 'vue'
import QuestLabelCapsule from '@/components/QuestLabelCapsule.vue'
import QuestNarratorPanel from '@/components/quest/QuestNarratorPanel.vue'
import QuestSolutionPanel from '@/components/quest/QuestSolutionPanel.vue'
import QuestThreeMeanLab from '@/components/quest/QuestThreeMeanLab.vue'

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

const emit = defineEmits(['advance', 'back', 'finish', 'dashboard', 'continue'])

const isFinalScene = computed(() => props.currentScene === props.totalScenes)
const showMeanLab = computed(() => props.scene?.id === 'temple-of-the-mean')
const canGoBack = computed(() => props.currentScene > 1)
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
    return props.nextQuestLabel ? `Continue to ${props.nextQuestLabel}` : 'Return to Dashboard'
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

function normalizeLine(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function joinNarrationParts(parts = []) {
  return parts.map((part) => normalizeLine(part)).filter(Boolean).join(' ')
}

function getExampleNarration(example = {}) {
  const parts = []

  if (example.title) {
    parts.push(example.title)
  }

  if (example.data) {
    parts.push(`Data set: ${example.data}.`)
  }

  if (example.expression) {
    parts.push(
      `${example.expression.label} equals ${example.expression.numerator} divided by ${example.expression.denominator} equals ${example.result}.`
    )
  }

  if (example.dataRows?.length) {
    parts.push(...example.dataRows)
  }

  if (!example.expression && example.result) {
    const resultLabel = example.label || 'Result'
    parts.push(`${resultLabel}: ${example.result}.`)
  }

  return parts
}

const solutionNarration = computed(() => {
  if (!props.isCompleted || !isFinalScene.value || !props.solution?.sections?.length) {
    return []
  }

  return [
    props.solution.eyebrow,
    props.solution.title,
    props.solution.description,
    ...props.solution.sections.flatMap((section) => [section.title, ...(section.lines || [])])
  ]
})

const lessonNarrator = computed(() => {
  const conceptLines = props.scene?.formula
    ? [
        `${props.scene.formula.label} equals ${props.scene.formula.numerator} divided by ${props.scene.formula.denominator}.`,
        'Add every value first, then divide by how many values appear in the set.'
      ]
    : props.scene?.conceptLines || []
  const meanLabNarration = showMeanLab.value
    ? [
        'Interactive Mean Lab.',
        'Drag the data points and watch the mean move.',
        'The mean marker uses every value. Pull one point far away and the average shifts with it.'
      ]
    : []

  return {
    ...props.narrator,
    label: props.narrator?.label || `${props.scene?.speaker || 'Lesson'} narrator`,
    title: props.narrator?.title || `${props.scene?.title || 'Quest 3'} narration`,
    script: joinNarrationParts([
      `Quest 3, scene ${props.currentScene} of ${props.totalScenes}.`,
      props.scene?.title,
      props.scene?.intro,
      props.quest?.subtitle,
      `Focus: ${sceneFocusLabel.value}.`,
      `Guide: ${props.scene?.speaker}.`,
      `Progress: ${completedSceneCount.value} of ${props.totalScenes} scenes read.`,
      ...(props.scene?.dialogue || []),
      props.scene?.conceptTitle,
      ...conceptLines,
      ...getExampleNarration(props.scene?.example),
      ...meanLabNarration,
      props.scene?.takeawayTitle,
      ...(props.scene?.takeawayLines || []),
      ...solutionNarration.value
    ])
  }
})
</script>

<template>
  <section class="page-grid quest-three-page" :class="`quest-three-page--${scene.tone || 'mean'}`">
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
      </div>

      <div class="quest-three__hero-side">
        <div class="quest-three__art-stage" aria-hidden="true">
          <img v-if="quest.cardImage" class="quest-three__banner" :src="quest.cardImage" :alt="quest.title" />
          <div class="quest-three__art-overlay"></div>
        </div>
      </div>
    </section>

    <section class="page-card section-card quest-three__lesson animate-fade-up" style="--delay: 0.08s">
      <div class="quest-three__lesson-shell">
        <QuestNarratorPanel class="quest-three__narrator" :narrator="lessonNarrator" compact />

        <div class="quest-three__flow">
          <section class="quest-three__section">
            <p class="quest-three__surface-label">{{ scene.speaker }}</p>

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
            <div class="quest-three__detail-grid">
              <article class="quest-three__surface">
                <p class="quest-three__surface-label">{{ scene.conceptTitle }}</p>

                <div v-if="scene.formula" class="quest-three__formula-card">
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
              </article>

              <article class="quest-three__surface quest-three__surface--accent">
                <p class="quest-three__surface-label">{{ scene.example.title }}</p>

                <p v-if="scene.example.data" class="quest-three__example-data">{{ scene.example.data }}</p>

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
              </article>
            </div>
          </section>

          <section v-if="showMeanLab" class="quest-three__section quest-three__section--lab">
            <QuestThreeMeanLab />
          </section>

          <section class="quest-three__section">
            <p class="quest-three__surface-label">{{ scene.takeawayTitle }}</p>

            <div class="quest-three__takeaway">
              <p v-for="line in scene.takeawayLines" :key="line" class="quest-three__takeaway-line">
                {{ line }}
              </p>
            </div>
          </section>

          <section v-if="isCompleted && isFinalScene && solution" class="quest-three__section quest-three__section--review">
            <QuestSolutionPanel :solution="solution" />
          </section>
        </div>
      </div>
    </section>

    <section class="page-card section-card quest-three__footer animate-fade-up" style="--delay: 0.14s">
      <button class="button button-ghost" type="button" @click="emit('dashboard')">Return to Dashboard</button>

      <div class="quest-three__nav-actions">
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
  min-height: 2.1rem;
  padding: 0.42rem 0.92rem;
  border-radius: 999px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.78);
  color: var(--color-primary);
  font-size: 0.78rem;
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
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.12), transparent 24%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(247, 251, 250, 0.86)),
    rgba(255, 255, 255, 0.76);
}

.quest-three__lesson-shell {
  display: grid;
  gap: 1.5rem;
  max-width: 920px;
  margin: 0 auto;
}

.quest-three__flow {
  display: grid;
  gap: 0;
}

.quest-three__section {
  display: grid;
  gap: 1rem;
  padding-block: 1.6rem;
}

.quest-three__section:first-child {
  padding-top: 0.1rem;
}

.quest-three__section + .quest-three__section {
  border-top: 1px solid rgba(135, 76, 98, 0.08);
}

.quest-three__detail-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.quest-three__surface {
  display: grid;
  gap: 0.95rem;
  padding: 1.15rem;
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

.quest-three__section--review :deep(.quest-solution) {
  gap: 1rem;
}

.quest-three__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.84)),
    rgba(255, 255, 255, 0.78);
}

.quest-three__nav-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
}

.quest-three__primary {
  min-width: min(100%, 180px);
}

@media (max-width: 980px) {
  .quest-three__detail-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .quest-three__art-stage {
    min-height: 220px;
  }

  .quest-three__footer {
    flex-direction: column;
    align-items: stretch;
  }

  .quest-three__nav-actions {
    width: 100%;
    justify-content: stretch;
  }

  .quest-three__nav-actions .button,
  .quest-three__footer > .button {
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
}
</style>
