<script setup>
import { computed } from 'vue'

const props = defineProps({
  totalStudents: {
    type: Number,
    default: 0
  },
  passedStudents: {
    type: Number,
    default: 0
  },
  inProgressStudents: {
    type: Number,
    default: 0
  }
})

const points = computed(() => {
  const t = Number(props.totalStudents) || 0
  const p = Number(props.passedStudents) || 0
  const i = Number(props.inProgressStudents) || 0
  const max = Math.max(t, p, i, 1)

  return [
    { label: 'Total Students', short: 'Total', value: t, x: 0 },
    { label: 'Passed Students', short: 'Passed', value: p, x: 1 },
    { label: 'In Progress', short: 'In progress', value: i, x: 2 }
  ].map((item) => ({
    ...item,
    yNorm: max > 0 ? item.value / max : 0
  }))
})

const pathD = computed(() => {
  const w = 100
  const h = 100
  const padX = 8
  const padY = 12
  const innerW = w - padX * 2
  const innerH = h - padY * 2
  const step = innerW / 2

  const coords = points.value.map((pt, idx) => {
    const x = padX + idx * step
    const y = padY + innerH * (1 - pt.yNorm)
    return { x, y }
  })

  return coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`).join(' ')
})

const areaD = computed(() => {
  const w = 100
  const h = 100
  const padX = 8
  const padY = 12
  const innerW = w - padX * 2
  const innerH = h - padY * 2
  const step = innerW / 2
  const baseY = padY + innerH

  const coords = points.value.map((pt, idx) => {
    const x = padX + idx * step
    const y = padY + innerH * (1 - pt.yNorm)
    return { x, y }
  })

  if (!coords.length) {
    return ''
  }

  const line = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`).join(' ')
  const last = coords[coords.length - 1]
  const first = coords[0]
  return `${line} L ${last.x.toFixed(2)} ${baseY.toFixed(2)} L ${first.x.toFixed(2)} ${baseY.toFixed(2)} Z`
})
</script>

<template>
  <article
    class="admin-summary-chart no-print"
    aria-label="Summary trend for total, passed, and in-progress students"
  >
    <div class="admin-summary-chart__head">
      <span class="eyebrow">Overview</span>
      <h3 class="heading-sm admin-summary-chart__title">Class snapshot</h3>
      <p class="text-soft admin-summary-chart__hint">
        One line connecting total enrollment, passed learners, and those still in progress.
      </p>
    </div>

    <div class="admin-summary-chart__frame">
      <svg
        class="admin-summary-chart__svg"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        role="img"
        aria-hidden="true"
      >
        <line
          class="admin-summary-chart__grid"
          x1="8"
          y1="24"
          x2="92"
          y2="24"
        />
        <line
          class="admin-summary-chart__grid"
          x1="8"
          y1="50"
          x2="92"
          y2="50"
        />
        <line
          class="admin-summary-chart__grid"
          x1="8"
          y1="76"
          x2="92"
          y2="76"
        />

        <path v-if="areaD" class="admin-summary-chart__area" :d="areaD" />
        <path v-if="pathD" class="admin-summary-chart__line" :d="pathD" fill="none" />

        <g v-for="(pt, idx) in points" :key="pt.label">
          <circle
            class="admin-summary-chart__dot"
            :cx="8 + idx * 42"
            :cy="12 + 76 * (1 - pt.yNorm)"
            r="2.4"
          />
        </g>
      </svg>

      <div class="admin-summary-chart__labels">
        <div v-for="pt in points" :key="pt.label" class="admin-summary-chart__label-col">
          <span class="admin-summary-chart__label-name">{{ pt.short }}</span>
          <strong class="admin-summary-chart__label-value">{{ pt.value }}</strong>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.admin-summary-chart {
  display: grid;
  gap: 1rem;
  padding: 1.2rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(247, 251, 250, 0.88)),
    rgba(255, 255, 255, 0.76);
  box-shadow: 0 12px 24px rgba(89, 122, 116, 0.08);
  min-width: 0;
}

.admin-summary-chart__head {
  display: grid;
  gap: 0.35rem;
}

.admin-summary-chart__title {
  margin: 0;
}

.admin-summary-chart__hint {
  margin: 0;
  font-size: 0.92rem;
  max-width: 42rem;
}

.admin-summary-chart__frame {
  display: grid;
  gap: 0.75rem;
}

.admin-summary-chart__svg {
  width: 100%;
  height: clamp(140px, 28vw, 220px);
  border-radius: var(--radius-md);
  background: rgba(247, 251, 250, 0.65);
  border: 1px solid rgba(135, 76, 98, 0.06);
}

.admin-summary-chart__grid {
  stroke: rgba(88, 114, 109, 0.14);
  stroke-width: 0.35;
  vector-effect: non-scaling-stroke;
}

.admin-summary-chart__area {
  fill: rgba(135, 76, 98, 0.12);
}

.admin-summary-chart__line {
  stroke: var(--color-primary);
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

.admin-summary-chart__dot {
  fill: #fff;
  stroke: var(--color-primary);
  stroke-width: 0.9;
  vector-effect: non-scaling-stroke;
}

.admin-summary-chart__labels {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  text-align: center;
}

.admin-summary-chart__label-col {
  display: grid;
  gap: 0.2rem;
  min-width: 0;
}

.admin-summary-chart__label-name {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-soft);
}

.admin-summary-chart__label-value {
  font-family: var(--font-heading);
  font-size: clamp(1.25rem, 2.5vw, 1.65rem);
  color: var(--color-primary);
  line-height: 1.1;
}

@media (max-width: 520px) {
  .admin-summary-chart__labels {
    grid-template-columns: 1fr;
    text-align: left;
  }

  .admin-summary-chart__label-col {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.75rem;
    padding: 0.35rem 0;
    border-bottom: 1px solid rgba(135, 76, 98, 0.08);
  }

  .admin-summary-chart__label-col:last-child {
    border-bottom: 0;
  }
}
</style>
