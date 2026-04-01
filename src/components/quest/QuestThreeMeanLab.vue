<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  interactive: {
    type: Object,
    default: null
  }
})

const MIN_VALUE = 0
const MAX_VALUE = 20
const VIEWBOX_WIDTH = 640
const VIEWBOX_HEIGHT = 180
const AXIS_LEFT = 56
const AXIS_RIGHT = VIEWBOX_WIDTH - 56
const POINT_ROWS = [78, 110, 78, 110, 78]
const DEFAULT_POINTS = [4, 8, 11, 15, 18]

const points = ref([...DEFAULT_POINTS])
const draggingIndex = ref(-1)
const svgRef = ref(null)

const pointLabels = computed(() => points.value.map((value) => Number(value.toFixed(0))))
const meanValue = computed(() => {
  const total = points.value.reduce((sum, value) => sum + value, 0)
  return total / points.value.length
})
const roundedMean = computed(() => Number(meanValue.value.toFixed(1)))
const sumValue = computed(() => points.value.reduce((sum, value) => sum + value, 0))
const plottedPoints = computed(() =>
  points.value.map((value, index) => ({
    index,
    value: Number(value.toFixed(0)),
    x: valueToX(value),
    y: POINT_ROWS[index] || 94
  }))
)
const meanMarkerX = computed(() => valueToX(meanValue.value))
const labTitle = computed(() => props.interactive?.title || 'Interactive Mean Lab')
const showLabEyebrow = computed(
  () => String(labTitle.value || '').trim().toLowerCase() !== 'interactive mean lab'
)
const labDescription = computed(
  () =>
    props.interactive?.description ||
    'The mean marker uses every value. Pull one point far away and the average shifts with it.'
)
const labFocusNote = computed(
  () =>
    props.interactive?.focusNote ||
    'Try pulling one point far to the right, then bring it back toward the group to see how the mean reacts.'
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
  <section class="mean-lab" aria-labelledby="mean-lab-title" data-narration-ignore="true">
    <div class="mean-lab__header">
      <div>
        <p v-if="showLabEyebrow" class="mean-lab__eyebrow">Interactive Mean Lab</p>
        <h3 id="mean-lab-title" class="heading-sm">{{ labTitle }}</h3>
        <p class="text-soft">
          {{ labDescription }}
        </p>
      </div>
      <button class="button button-ghost" type="button" @click="resetPoints">Reset values</button>
    </div>

    <div class="mean-lab__canvas">
      <svg
        ref="svgRef"
        class="mean-lab__svg"
        viewBox="0 0 640 180"
        role="img"
        aria-label="Draggable number line showing how the mean changes"
        @pointermove="handlePointerMove"
        @pointerup="handlePointerUp"
        @pointerleave="handlePointerUp"
        @pointercancel="handlePointerUp"
      >
        <defs>
          <linearGradient id="mean-lab-axis" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stop-color="#7bb1a7" />
            <stop offset="100%" stop-color="#874c62" />
          </linearGradient>
        </defs>

        <line x1="56" y1="144" x2="584" y2="144" class="mean-lab__axis" />

        <g aria-hidden="true">
          <g v-for="tick in ticks" :key="tick.value">
            <line :x1="tick.x" y1="136" :x2="tick.x" y2="152" class="mean-lab__tick" />
            <text :x="tick.x" y="170" class="mean-lab__tick-label">{{ tick.value }}</text>
          </g>
        </g>

        <line :x1="meanMarkerX" y1="38" :x2="meanMarkerX" y2="144" class="mean-lab__mean-line" />
        <polygon
          :points="`${meanMarkerX},30 ${meanMarkerX + 11},42 ${meanMarkerX},54 ${meanMarkerX - 11},42`"
          class="mean-lab__mean-marker"
        />
        <text :x="meanMarkerX" y="20" class="mean-lab__mean-label">Mean {{ roundedMean }}</text>

        <g
          v-for="point in plottedPoints"
          :key="point.index"
          class="mean-lab__point-group"
          @pointerdown="handlePointerDown(point.index, $event)"
        >
          <line :x1="point.x" :y1="point.y" :x2="point.x" y2="144" class="mean-lab__guide" />
          <circle :cx="point.x" :cy="point.y" r="13" class="mean-lab__point" />
          <text :x="point.x" :y="point.y + 4" class="mean-lab__point-value">{{ point.value }}</text>
        </g>
      </svg>
    </div>

    <div class="mean-lab__footer">
      <div class="mean-lab__chips" aria-label="Current data values">
        <span v-for="(value, index) in pointLabels" :key="`${index}-${value}`" class="mean-lab__chip">
          {{ value }}
        </span>
      </div>
      <div class="mean-lab__formula" role="math">
        <span class="mean-lab__formula-label">Mean</span>
        <span class="mean-lab__formula-eq">=</span>
        <span class="mean-lab__fraction" aria-hidden="true">
          <span class="mean-lab__fraction-top">{{ sumValue }}</span>
          <span class="mean-lab__fraction-bottom">{{ pointLabels.length }}</span>
        </span>
        <span class="mean-lab__formula-eq">=</span>
        <strong>{{ roundedMean }}</strong>
      </div>
      <p class="mean-lab__tip">{{ labFocusNote }}</p>
    </div>
  </section>
</template>

<style scoped>
.mean-lab {
  display: grid;
  gap: 1rem;
  min-width: 0;
  padding: 1rem 1.05rem;
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.34);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.2), transparent 35%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.56), rgba(247, 251, 250, 0.34)),
    rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(15px) saturate(135%);
  -webkit-backdrop-filter: blur(15px) saturate(135%);
}

.mean-lab__header {
  display: flex;
  gap: 0.9rem;
  justify-content: space-between;
  align-items: start;
  flex-wrap: wrap;
}

.mean-lab__header h3,
.mean-lab__header p {
  margin: 0;
}

.mean-lab__eyebrow {
  margin: 0 0 0.45rem;
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.mean-lab__canvas {
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border-radius: 22px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.5);
}

.mean-lab__svg {
  width: 100%;
  height: auto;
  display: block;
  touch-action: none;
}

.mean-lab__axis {
  stroke: url(#mean-lab-axis);
  stroke-width: 5;
  stroke-linecap: round;
}

.mean-lab__tick {
  stroke: rgba(135, 76, 98, 0.26);
  stroke-width: 1.6;
}

.mean-lab__tick-label {
  fill: var(--color-text-soft);
  font-size: 10px;
  font-weight: 700;
  text-anchor: middle;
}

.mean-lab__guide {
  stroke: rgba(135, 76, 98, 0.2);
  stroke-width: 1.4;
  stroke-dasharray: 4 5;
}

.mean-lab__point-group {
  cursor: grab;
}

.mean-lab__point-group:active {
  cursor: grabbing;
}

.mean-lab__point {
  fill: #874c62;
  stroke: rgba(255, 255, 255, 0.94);
  stroke-width: 4;
  filter: drop-shadow(0 10px 18px rgba(44, 32, 37, 0.16));
}

.mean-lab__point-value {
  fill: #fff8fb;
  font-size: 10px;
  font-weight: 900;
  text-anchor: middle;
}

.mean-lab__mean-line {
  stroke: rgba(242, 167, 48, 0.95);
  stroke-width: 3;
}

.mean-lab__mean-marker {
  fill: rgba(242, 167, 48, 0.95);
}

.mean-lab__mean-label {
  fill: #7a5520;
  font-size: 12px;
  font-weight: 900;
  text-anchor: middle;
}

.mean-lab__footer {
  display: grid;
  gap: 0.8rem;
}

.mean-lab__chips {
  display: flex;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.mean-lab__chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 42px;
  min-height: 34px;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.76);
  border: 1px solid rgba(135, 76, 98, 0.16);
  color: var(--color-primary);
  font-weight: 900;
}

.mean-lab__formula {
  margin: 0;
  line-height: 1.65;
  color: var(--color-text);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
}

.mean-lab__formula-label {
  color: var(--color-primary);
  font-family: var(--font-heading);
  font-size: 1.08rem;
}

.mean-lab__formula-eq {
  font-weight: 900;
}

.mean-lab__fraction {
  display: inline-grid;
  min-width: 84px;
  text-align: center;
}

.mean-lab__fraction-top,
.mean-lab__fraction-bottom {
  padding: 0.2rem 0.35rem;
}

.mean-lab__fraction-top {
  border-bottom: 2px solid rgba(135, 76, 98, 0.24);
}

.mean-lab__tip {
  margin: 0;
  line-height: 1.65;
  color: var(--color-text-soft);
}

.mean-lab__formula strong {
  color: var(--color-primary);
}

@media (max-width: 640px) {
  .mean-lab {
    padding: 0.95rem;
  }
}
</style>
