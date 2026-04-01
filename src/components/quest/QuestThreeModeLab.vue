<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  interactive: {
    type: Object,
    default: null
  }
})

const MIN_VALUE = 1
const MAX_VALUE = 10
const AXIS_LEFT = 56
const AXIS_RIGHT = 584
const BASE_POINT_Y = 118
const STACK_STEP = 24
const DEFAULT_POINTS = [2, 3, 3, 4, 5, 7]

const points = ref([...DEFAULT_POINTS])
const draggingIndex = ref(-1)
const svgRef = ref(null)

const sortedValues = computed(() => points.value.slice().sort((left, right) => left - right))
const frequencyEntries = computed(() => {
  const counts = new Map()

  sortedValues.value.forEach((value) => {
    counts.set(value, (counts.get(value) || 0) + 1)
  })

  return Array.from(counts.entries()).map(([value, count]) => ({
    id: String(value),
    value,
    count
  }))
})
const highestFrequency = computed(() =>
  frequencyEntries.value.reduce((highest, entry) => Math.max(highest, entry.count), 0)
)
const modeValues = computed(() =>
  highestFrequency.value > 1
    ? frequencyEntries.value
        .filter((entry) => entry.count === highestFrequency.value)
        .map((entry) => entry.value)
    : []
)
const plottedPoints = computed(() => {
  const stackCounts = {}

  return points.value.map((value, index) => {
    const roundedValue = Number(value.toFixed(0))
    const stackLevel = stackCounts[roundedValue] || 0
    stackCounts[roundedValue] = stackLevel + 1

    return {
      index,
      value: roundedValue,
      x: valueToX(roundedValue),
      y: BASE_POINT_Y - stackLevel * STACK_STEP
    }
  })
})
const datasetChips = computed(() =>
  sortedValues.value.map((value, index) => ({
    id: `${index}-${value}`,
    value
  }))
)
const modeSummary = computed(() => {
  if (!modeValues.value.length) {
    return 'Mode = no repeated value yet'
  }

  if (modeValues.value.length === 1) {
    return `Mode = ${modeValues.value[0]}`
  }

  return `Modes = ${modeValues.value.join(', ')}`
})
const labTitle = computed(() => props.interactive?.title || 'Interactive Mode Lab')
const showLabEyebrow = computed(
  () => String(labTitle.value || '').trim().toLowerCase() !== 'interactive mode lab'
)
const labDescription = computed(
  () =>
    props.interactive?.description ||
    'Drag the values until some numbers repeat, then watch the most frequent value rise as the mode.'
)
const labFocusNote = computed(
  () =>
    props.interactive?.focusNote ||
    'Stack two or more points on the same number line position and compare the frequency chips below to spot the mode.'
)
const ticks = computed(() =>
  Array.from({ length: MAX_VALUE - MIN_VALUE + 1 }, (_, index) => {
    const value = MIN_VALUE + index
    return {
      value,
      x: valueToX(value)
    }
  })
)

function clampValue(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function valueToX(value) {
  const safeValue = clampValue(value, MIN_VALUE, MAX_VALUE)
  const ratio = (safeValue - MIN_VALUE) / (MAX_VALUE - MIN_VALUE)
  return AXIS_LEFT + ratio * (AXIS_RIGHT - AXIS_LEFT)
}

function clientToValue(clientX) {
  const bounds = svgRef.value?.getBoundingClientRect()

  if (!bounds?.width) {
    return MIN_VALUE
  }

  const ratio = clampValue((clientX - bounds.left) / bounds.width, 0, 1)
  const exactValue = MIN_VALUE + ratio * (MAX_VALUE - MIN_VALUE)
  return Math.round(exactValue)
}

function updateDraggedPoint(clientX) {
  if (draggingIndex.value < 0) {
    return
  }

  const nextValue = clientToValue(clientX)
  points.value = points.value.map((value, index) =>
    index === draggingIndex.value ? nextValue : value
  )
}

function handlePointerDown(index, event) {
  draggingIndex.value = index
  updateDraggedPoint(event.clientX)
}

function handlePointerMove(event) {
  updateDraggedPoint(event.clientX)
}

function handlePointerUp() {
  draggingIndex.value = -1
}

function resetPoints() {
  points.value = [...DEFAULT_POINTS]
  draggingIndex.value = -1
}
</script>

<template>
  <section class="mode-lab" aria-labelledby="mode-lab-title" data-narration-ignore="true">
    <div class="mode-lab__header">
      <div>
        <p v-if="showLabEyebrow" class="mode-lab__eyebrow">Interactive Mode Lab</p>
        <h3 id="mode-lab-title" class="heading-sm">{{ labTitle }}</h3>
        <p class="text-soft">
          {{ labDescription }}
        </p>
      </div>

      <button class="button button-ghost" type="button" @click="resetPoints">Reset values</button>
    </div>

    <div class="mode-lab__canvas">
      <svg
        ref="svgRef"
        class="mode-lab__svg"
        viewBox="0 0 640 180"
        role="img"
        aria-label="Draggable number line showing how mode appears when values repeat"
        @pointermove="handlePointerMove"
        @pointerup="handlePointerUp"
        @pointerleave="handlePointerUp"
        @pointercancel="handlePointerUp"
      >
        <defs>
          <linearGradient id="mode-lab-axis" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stop-color="#a86a7f" />
            <stop offset="100%" stop-color="#874c62" />
          </linearGradient>
        </defs>

        <line x1="56" y1="144" x2="584" y2="144" class="mode-lab__axis" />

        <g aria-hidden="true">
          <g v-for="tick in ticks" :key="tick.value">
            <line :x1="tick.x" y1="136" :x2="tick.x" y2="152" class="mode-lab__tick" />
            <text :x="tick.x" y="170" class="mode-lab__tick-label">{{ tick.value }}</text>
          </g>
        </g>

        <g v-if="modeValues.length" aria-hidden="true">
          <g v-for="value in modeValues" :key="value">
            <line :x1="valueToX(value)" y1="26" :x2="valueToX(value)" y2="144" class="mode-lab__mode-line" />
            <text :x="valueToX(value)" y="18" class="mode-lab__mode-label">Mode {{ value }}</text>
          </g>
        </g>

        <g
          v-for="point in plottedPoints"
          :key="point.index"
          class="mode-lab__point-group"
          @pointerdown="handlePointerDown(point.index, $event)"
        >
          <line :x1="point.x" :y1="point.y" :x2="point.x" y2="144" class="mode-lab__guide" />
          <circle :cx="point.x" :cy="point.y" r="13" class="mode-lab__point" />
          <text :x="point.x" :y="point.y + 4" class="mode-lab__point-value">{{ point.value }}</text>
        </g>
      </svg>
    </div>

    <div class="mode-lab__footer">
      <div class="mode-lab__section">
        <p class="mode-lab__label">Current dataset</p>
        <div class="mode-lab__chips" aria-label="Current data values">
          <span v-for="chip in datasetChips" :key="chip.id" class="mode-lab__chip">
            {{ chip.value }}
          </span>
        </div>
      </div>

      <div class="mode-lab__section">
        <p class="mode-lab__label">Frequency</p>
        <div class="mode-lab__frequency" aria-label="Frequency of each value">
          <span
            v-for="entry in frequencyEntries"
            :key="entry.id"
            class="mode-lab__frequency-chip"
            :class="{ 'mode-lab__frequency-chip--active': modeValues.includes(entry.value) }"
          >
            {{ entry.value }} x {{ entry.count }}
          </span>
        </div>
      </div>

      <p class="mode-lab__formula">{{ modeSummary }}</p>
      <p class="mode-lab__tip">{{ labFocusNote }}</p>
    </div>
  </section>
</template>

<style scoped>
.mode-lab {
  display: grid;
  gap: 1rem;
  min-width: 0;
  padding: 1rem 1.05rem;
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.34);
  background:
    radial-gradient(circle at top right, rgba(135, 76, 98, 0.18), transparent 35%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.56), rgba(247, 251, 250, 0.34)),
    rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(15px) saturate(135%);
  -webkit-backdrop-filter: blur(15px) saturate(135%);
}

.mode-lab__header {
  display: flex;
  gap: 0.9rem;
  justify-content: space-between;
  align-items: start;
  flex-wrap: wrap;
}

.mode-lab__header h3,
.mode-lab__header p {
  margin: 0;
}

.mode-lab__eyebrow,
.mode-lab__label {
  margin: 0 0 0.45rem;
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.mode-lab__canvas {
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border-radius: 22px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.5);
}

.mode-lab__svg {
  width: 100%;
  height: auto;
  display: block;
  touch-action: none;
}

.mode-lab__axis {
  stroke: url(#mode-lab-axis);
  stroke-width: 5;
  stroke-linecap: round;
}

.mode-lab__tick {
  stroke: rgba(135, 76, 98, 0.26);
  stroke-width: 1.6;
}

.mode-lab__tick-label {
  fill: var(--color-text-soft);
  font-size: 10px;
  font-weight: 700;
  text-anchor: middle;
}

.mode-lab__guide {
  stroke: rgba(135, 76, 98, 0.18);
  stroke-width: 1.4;
  stroke-dasharray: 4 5;
}

.mode-lab__point-group {
  cursor: grab;
}

.mode-lab__point-group:active {
  cursor: grabbing;
}

.mode-lab__point {
  fill: #874c62;
  stroke: rgba(255, 255, 255, 0.94);
  stroke-width: 4;
  filter: drop-shadow(0 10px 18px rgba(44, 32, 37, 0.16));
}

.mode-lab__point-value {
  fill: #fff8fb;
  font-size: 10px;
  font-weight: 900;
  text-anchor: middle;
}

.mode-lab__mode-line {
  stroke: rgba(135, 76, 98, 0.9);
  stroke-width: 3;
}

.mode-lab__mode-label {
  fill: #6d3c4d;
  font-size: 12px;
  font-weight: 900;
  text-anchor: middle;
}

.mode-lab__footer {
  display: grid;
  gap: 0.8rem;
}

.mode-lab__section {
  display: grid;
  gap: 0.45rem;
}

.mode-lab__chips,
.mode-lab__frequency {
  display: flex;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.mode-lab__chip,
.mode-lab__frequency-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.76);
  border: 1px solid rgba(135, 76, 98, 0.16);
  color: var(--color-primary);
  font-weight: 900;
}

.mode-lab__chip {
  min-width: 42px;
}

.mode-lab__frequency-chip--active {
  background: rgba(135, 76, 98, 0.16);
  border-color: rgba(135, 76, 98, 0.26);
  color: #6d3c4d;
}

.mode-lab__formula,
.mode-lab__tip {
  margin: 0;
  line-height: 1.65;
  color: var(--color-text);
}

.mode-lab__tip {
  color: var(--color-text-soft);
}

@media (max-width: 640px) {
  .mode-lab {
    padding: 0.95rem;
  }

  .mode-lab__header .button {
    width: 100%;
  }
}
</style>
