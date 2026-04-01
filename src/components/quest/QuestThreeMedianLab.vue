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
const AXIS_LEFT = 56
const AXIS_RIGHT = VIEWBOX_WIDTH - 56
const PRESETS = {
  odd: [4, 8, 11, 15, 18],
  even: [3, 6, 9, 12, 15, 18]
}

const activePreset = ref('odd')
const points = ref([...PRESETS.odd])
const draggingIndex = ref(-1)
const svgRef = ref(null)

const plottedPoints = computed(() => {
  const rows = buildPointRows(points.value.length)

  return points.value.map((value, index) => ({
    index,
    value: Number(value.toFixed(0)),
    x: valueToX(value),
    y: rows[index] || 94
  }))
})
const sortedValues = computed(() => points.value.slice().sort((left, right) => left - right))
const middleIndexes = computed(() => {
  const length = sortedValues.value.length

  if (length % 2 === 1) {
    return [Math.floor(length / 2)]
  }

  return [length / 2 - 1, length / 2]
})
const medianValue = computed(() => {
  const middle = middleIndexes.value

  if (middle.length === 1) {
    return sortedValues.value[middle[0]] || 0
  }

  return ((sortedValues.value[middle[0]] || 0) + (sortedValues.value[middle[1]] || 0)) / 2
})
const medianMarkerX = computed(() => valueToX(medianValue.value))
const medianLabel = computed(() => formatValue(medianValue.value))
const orderedChips = computed(() =>
  sortedValues.value.map((value, index) => ({
    id: `${index}-${value}`,
    value: formatValue(value),
    isMiddle: middleIndexes.value.includes(index)
  }))
)
const medianFormula = computed(() => {
  if (middleIndexes.value.length === 1) {
    return {
      kind: 'text',
      text: `Median = middle value = ${formatValue(sortedValues.value[middleIndexes.value[0]])}`
    }
  }

  const leftValue = sortedValues.value[middleIndexes.value[0]]
  const rightValue = sortedValues.value[middleIndexes.value[1]]
  return {
    kind: 'fraction',
    numerator: `${formatValue(leftValue)} + ${formatValue(rightValue)}`,
    denominator: '2',
    result: medianLabel.value
  }
})
const ticks = computed(() =>
  Array.from({ length: MAX_VALUE - MIN_VALUE + 1 }, (_, index) => {
    const value = MIN_VALUE + index
    return {
      value,
      x: valueToX(value)
    }
  })
)
const labTitle = computed(() => props.interactive?.title || 'Interactive Median Lab')
const showLabEyebrow = computed(
  () => String(labTitle.value || '').trim().toLowerCase() !== 'interactive median lab'
)
const labDescription = computed(
  () =>
    props.interactive?.description ||
    'Arrange and drag the values, then watch the ordered set reveal the middle number or middle pair.'
)
const labFocusNote = computed(
  () =>
    props.interactive?.focusNote ||
    'Switch between odd and even sets, then drag the outer values and the middle values to see when the median changes.'
)

function buildPointRows(length) {
  return Array.from({ length }, (_, index) => (index % 2 === 0 ? 78 : 110))
}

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

function formatValue(value) {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(1)))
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

function setPreset(presetKey) {
  activePreset.value = presetKey
  points.value = [...PRESETS[presetKey]]
  draggingIndex.value = -1
}

function resetPoints() {
  setPreset(activePreset.value)
}
</script>

<template>
  <section class="median-lab" aria-labelledby="median-lab-title" data-narration-ignore="true">
    <div class="median-lab__header">
      <div>
        <p v-if="showLabEyebrow" class="median-lab__eyebrow">Interactive Median Lab</p>
        <h3 id="median-lab-title" class="heading-sm">{{ labTitle }}</h3>
        <p class="text-soft">
          {{ labDescription }}
        </p>
      </div>

      <div class="median-lab__actions">
        <div class="median-lab__preset-toggle" role="group" aria-label="Choose a dataset size">
          <button
            class="median-lab__preset-button"
            :class="{ 'median-lab__preset-button--active': activePreset === 'odd' }"
            type="button"
            @click="setPreset('odd')"
          >
            Odd Set
          </button>
          <button
            class="median-lab__preset-button"
            :class="{ 'median-lab__preset-button--active': activePreset === 'even' }"
            type="button"
            @click="setPreset('even')"
          >
            Even Set
          </button>
        </div>

        <button class="button button-ghost" type="button" @click="resetPoints">Reset values</button>
      </div>
    </div>

    <div class="median-lab__canvas">
      <svg
        ref="svgRef"
        class="median-lab__svg"
        viewBox="0 0 640 180"
        role="img"
        aria-label="Draggable number line showing how the median changes"
        @pointermove="handlePointerMove"
        @pointerup="handlePointerUp"
        @pointerleave="handlePointerUp"
        @pointercancel="handlePointerUp"
      >
        <defs>
          <linearGradient id="median-lab-axis" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stop-color="#7bb1a7" />
            <stop offset="100%" stop-color="#5aa799" />
          </linearGradient>
        </defs>

        <line x1="56" y1="144" x2="584" y2="144" class="median-lab__axis" />

        <g aria-hidden="true">
          <g v-for="tick in ticks" :key="tick.value">
            <line :x1="tick.x" y1="136" :x2="tick.x" y2="152" class="median-lab__tick" />
            <text :x="tick.x" y="170" class="median-lab__tick-label">{{ tick.value }}</text>
          </g>
        </g>

        <line :x1="medianMarkerX" y1="34" :x2="medianMarkerX" y2="144" class="median-lab__median-line" />
        <polygon
          :points="`${medianMarkerX},28 ${medianMarkerX + 11},40 ${medianMarkerX},52 ${medianMarkerX - 11},40`"
          class="median-lab__median-marker"
        />
        <text :x="medianMarkerX" y="18" class="median-lab__median-label">Median {{ medianLabel }}</text>

        <g
          v-for="point in plottedPoints"
          :key="point.index"
          class="median-lab__point-group"
          @pointerdown="handlePointerDown(point.index, $event)"
        >
          <line :x1="point.x" :y1="point.y" :x2="point.x" y2="144" class="median-lab__guide" />
          <circle :cx="point.x" :cy="point.y" r="13" class="median-lab__point" />
          <text :x="point.x" :y="point.y + 4" class="median-lab__point-value">{{ point.value }}</text>
        </g>
      </svg>
    </div>

    <div class="median-lab__footer">
      <div class="median-lab__ordered">
        <p class="median-lab__label">Ordered values</p>
        <div class="median-lab__chips" aria-label="Ordered data values">
          <span
            v-for="chip in orderedChips"
            :key="chip.id"
            class="median-lab__chip"
            :class="{ 'median-lab__chip--middle': chip.isMiddle }"
          >
            {{ chip.value }}
          </span>
        </div>
      </div>

      <div class="median-lab__formula" role="math">
        <template v-if="medianFormula.kind === 'fraction'">
          <span class="median-lab__formula-label">Median</span>
          <span class="median-lab__formula-eq">=</span>
          <span class="median-lab__fraction" aria-hidden="true">
            <span class="median-lab__fraction-top">{{ medianFormula.numerator }}</span>
            <span class="median-lab__fraction-bottom">{{ medianFormula.denominator }}</span>
          </span>
          <span class="median-lab__formula-eq">=</span>
          <strong>{{ medianFormula.result }}</strong>
        </template>
        <template v-else>
          {{ medianFormula.text }}
        </template>
      </div>
      <p class="median-lab__tip">{{ labFocusNote }}</p>
    </div>
  </section>
</template>

<style scoped>
.median-lab {
  display: grid;
  gap: 1rem;
  min-width: 0;
  padding: 1rem 1.05rem;
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.34);
  background:
    radial-gradient(circle at top right, rgba(167, 210, 203, 0.22), transparent 35%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.56), rgba(247, 251, 250, 0.34)),
    rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(15px) saturate(135%);
  -webkit-backdrop-filter: blur(15px) saturate(135%);
}

.median-lab__header {
  display: flex;
  gap: 0.9rem;
  justify-content: space-between;
  align-items: start;
  flex-wrap: wrap;
}

.median-lab__header h3,
.median-lab__header p {
  margin: 0;
}

.median-lab__eyebrow,
.median-lab__label {
  margin: 0 0 0.45rem;
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.median-lab__actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.median-lab__preset-toggle {
  display: inline-flex;
  padding: 0.24rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.76);
  border: 1px solid rgba(135, 76, 98, 0.12);
}

.median-lab__preset-button {
  border: 0;
  min-height: 2.3rem;
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  background: transparent;
  color: var(--color-text-soft);
  font-weight: 800;
  transition:
    background var(--transition-base),
    color var(--transition-base),
    box-shadow var(--transition-base);
}

.median-lab__preset-button--active {
  background: rgba(167, 210, 203, 0.26);
  color: #2f5f58;
  box-shadow: 0 10px 18px rgba(89, 122, 116, 0.08);
}

.median-lab__canvas {
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border-radius: 22px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.5);
}

.median-lab__svg {
  width: 100%;
  height: auto;
  display: block;
  touch-action: none;
}

.median-lab__axis {
  stroke: url(#median-lab-axis);
  stroke-width: 5;
  stroke-linecap: round;
}

.median-lab__tick {
  stroke: rgba(135, 76, 98, 0.26);
  stroke-width: 1.6;
}

.median-lab__tick-label {
  fill: var(--color-text-soft);
  font-size: 10px;
  font-weight: 700;
  text-anchor: middle;
}

.median-lab__guide {
  stroke: rgba(94, 167, 153, 0.24);
  stroke-width: 1.4;
  stroke-dasharray: 4 5;
}

.median-lab__point-group {
  cursor: grab;
}

.median-lab__point-group:active {
  cursor: grabbing;
}

.median-lab__point {
  fill: #5aa799;
  stroke: rgba(255, 255, 255, 0.94);
  stroke-width: 4;
  filter: drop-shadow(0 10px 18px rgba(44, 32, 37, 0.16));
}

.median-lab__point-value {
  fill: #f7fffd;
  font-size: 10px;
  font-weight: 900;
  text-anchor: middle;
}

.median-lab__median-line {
  stroke: rgba(56, 133, 118, 0.96);
  stroke-width: 3;
}

.median-lab__median-marker {
  fill: rgba(56, 133, 118, 0.96);
}

.median-lab__median-label {
  fill: #2f5f58;
  font-size: 12px;
  font-weight: 900;
  text-anchor: middle;
}

.median-lab__footer {
  display: grid;
  gap: 0.8rem;
}

.median-lab__ordered {
  display: grid;
  gap: 0.45rem;
}

.median-lab__chips {
  display: flex;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.median-lab__chip {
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

.median-lab__chip--middle {
  background: rgba(167, 210, 203, 0.22);
  border-color: rgba(56, 133, 118, 0.22);
  color: #2f5f58;
}

.median-lab__formula,
.median-lab__tip {
  margin: 0;
  line-height: 1.65;
  color: var(--color-text);
}

.median-lab__formula {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
}

.median-lab__formula-label {
  color: var(--color-primary);
  font-family: var(--font-heading);
  font-size: 1.08rem;
}

.median-lab__formula-eq {
  font-weight: 900;
}

.median-lab__fraction {
  display: inline-grid;
  min-width: 84px;
  text-align: center;
}

.median-lab__fraction-top,
.median-lab__fraction-bottom {
  padding: 0.2rem 0.35rem;
}

.median-lab__fraction-top {
  border-bottom: 2px solid rgba(56, 133, 118, 0.28);
}

.median-lab__tip {
  color: var(--color-text-soft);
}

@media (max-width: 640px) {
  .median-lab {
    padding: 0.95rem;
  }

  .median-lab__actions {
    width: 100%;
    justify-content: stretch;
  }

  .median-lab__preset-toggle,
  .median-lab__actions .button {
    width: 100%;
  }

  .median-lab__preset-button {
    flex: 1 1 0;
  }
}
</style>
