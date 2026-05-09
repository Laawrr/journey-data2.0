<script setup>
import { computed } from 'vue'

const props = defineProps({
  rubric: {
    type: Object,
    required: true
  }
})

const rubricHeadingId = computed(() =>
  `quest-rubric-${String(props.rubric?.title || 'section')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}`
)

const rubricLevels = computed(() => props.rubric.criteria?.[0]?.levels || [])
const totalScore = computed(() => String(props.rubric.total || '').replace(/\s*points$/i, ''))
</script>

<template>
  <section class="quest-rubric" :aria-labelledby="rubricHeadingId">
    <div class="quest-rubric__header">
      <span class="eyebrow">Scoring Guide</span>
      <div class="quest-rubric__title-row">
        <h3 :id="rubricHeadingId" class="heading-sm">{{ rubric.title }}</h3>
        <p class="quest-rubric__total">Total: {{ rubric.total }}</p>
      </div>
    </div>

    <div class="quest-rubric__table-wrap" role="region" :aria-label="`${rubric.title} criteria`" tabindex="0">
      <table class="quest-rubric__table">
        <caption class="quest-rubric__caption">
          {{ rubric.title }} criteria and point levels
        </caption>
        <thead>
          <tr>
            <th scope="col">Criteria</th>
            <th v-for="level in rubricLevels" :key="level.label" scope="col">
              {{ level.label }} ({{ level.points }})
            </th>
            <th scope="col">Points</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="criterion in rubric.criteria" :key="criterion.name">
            <th scope="row">{{ criterion.name }}</th>
            <td v-for="level in criterion.levels" :key="`${criterion.name}-${level.label}`">
              {{ level.description }}
            </td>
            <td aria-label="Points"></td>
          </tr>
          <tr class="quest-rubric__total-row">
            <th scope="row">Total</th>
            <td :colspan="rubricLevels.length"></td>
            <td>{{ totalScore }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.quest-rubric {
  display: grid;
  gap: 1rem;
  padding: 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--assessment-card-border, rgba(135, 76, 98, 0.1));
  background:
    radial-gradient(circle at top right, var(--assessment-intro-glow, rgba(242, 211, 136, 0.2)), transparent 36%),
    linear-gradient(
      180deg,
      var(--assessment-card-top, rgba(255, 255, 255, 0.84)),
      var(--assessment-card-bottom, rgba(247, 251, 250, 0.72))
    ),
    var(--assessment-card-base, rgba(255, 255, 255, 0.56));
}

.quest-rubric__header {
  display: grid;
  gap: 0.75rem;
}

.quest-rubric__title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.quest-rubric__total {
  margin: 0;
  flex: 0 0 auto;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  background: rgba(242, 211, 136, 0.28);
  color: #6b4e13;
  font-weight: 900;
}

.quest-rubric__table-wrap {
  overflow-x: auto;
  border-radius: calc(var(--radius-lg) - 6px);
  border: 1px solid rgba(135, 76, 98, 0.1);
  background: rgba(255, 255, 255, 0.68);
}

.quest-rubric__table {
  width: 100%;
  min-width: 840px;
  border-collapse: collapse;
}

.quest-rubric__caption {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.quest-rubric__table th,
.quest-rubric__table td {
  padding: 0.85rem 0.9rem;
  border-bottom: 1px solid rgba(135, 76, 98, 0.08);
  border-right: 1px solid rgba(135, 76, 98, 0.08);
  vertical-align: top;
  text-align: left;
  line-height: 1.5;
}

.quest-rubric__table th:last-child,
.quest-rubric__table td:last-child {
  border-right: 0;
}

.quest-rubric__table tbody tr:last-child th,
.quest-rubric__table tbody tr:last-child td {
  border-bottom: 0;
}

.quest-rubric__table thead th {
  background: rgba(247, 251, 250, 0.9);
  color: var(--color-primary);
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.quest-rubric__table tbody th {
  width: 17%;
  color: var(--color-primary);
  font-weight: 900;
}

.quest-rubric__table td {
  color: var(--color-text);
}

.quest-rubric__table th:last-child,
.quest-rubric__table td:last-child {
  width: 8rem;
  text-align: center;
  font-weight: 900;
  color: var(--color-primary);
}

.quest-rubric__total-row th,
.quest-rubric__total-row td {
  background: rgba(242, 211, 136, 0.16);
  font-weight: 900;
}

@media (max-width: 700px) {
  .quest-rubric {
    padding: 0.85rem;
  }

  .quest-rubric__title-row {
    display: grid;
  }

  .quest-rubric__total {
    justify-self: start;
  }
}
</style>
