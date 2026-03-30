<script setup>
import ProgressBar from './ProgressBar.vue'
import StatusBadge from './StatusBadge.vue'
import SummaryCard from './SummaryCard.vue'

defineProps({
  quest: {
    type: Object,
    required: true
  },
  status: {
    type: String,
    required: true
  },
  progressValue: {
    type: Number,
    default: 0
  },
  attempts: {
    type: Number,
    default: 0
  }
})
</script>

<template>
  <section class="page-grid quest-layout">
    <section class="page-card section-card split-layout quest-layout__hero animate-fade-up" style="--delay: 0.02s">
      <div class="stack-md">
        <span class="eyebrow">Quest {{ quest.order }}</span>
        <div class="stack-sm">
          <h1 class="heading-lg">{{ quest.pageTitle || quest.title }}</h1>
          <p class="text-soft">{{ quest.subtitle }}</p>
        </div>
        <div class="pill-row">
          <StatusBadge :status="status" />
        </div>
      </div>

      <div class="stack-md">
        <SummaryCard title="Instruction" :description="quest.instruction" />
        <div class="stat-card stack-sm quest-layout__progress-card">
          <strong>Quest Progress</strong>
          <ProgressBar :value="progressValue" label="Current state" />
          <p class="text-soft">{{ attempts }} recorded attempts</p>
        </div>
      </div>
    </section>

    <section class="page-card section-card stack-lg quest-layout__panel animate-fade-up" style="--delay: 0.08s">
      <SummaryCard eyebrow="Story / Dialogue" :title="quest.storyLead" :description="quest.instruction">
        <slot name="story" />
      </SummaryCard>
    </section>

    <section class="page-card section-card stack-lg quest-layout__panel animate-fade-up" style="--delay: 0.14s">
      <SummaryCard eyebrow="Data / Scenario" title="Read the information carefully">
        <slot name="data" />
      </SummaryCard>
    </section>

    <section
      class="page-card section-card stack-lg quest-layout__panel quest-layout__panel--task animate-fade-up"
      style="--delay: 0.2s"
    >
      <SummaryCard eyebrow="Task / Quiz" :title="quest.task.title" :description="quest.task.prompt">
        <slot name="task" />
      </SummaryCard>
    </section>
  </section>
</template>

<style scoped>
.quest-layout__hero {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.28), transparent 26%),
    radial-gradient(circle at bottom left, rgba(167, 210, 203, 0.26), transparent 32%),
    rgba(247, 251, 250, 0.92);
}

.quest-layout__hero::after {
  content: '';
  position: absolute;
  inset: auto -46px -52px auto;
  width: 170px;
  height: 170px;
  border-radius: 50%;
  background: rgba(242, 211, 136, 0.18);
}

.quest-layout__progress-card {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.82), rgba(247, 251, 250, 0.72)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.12), transparent 40%);
}

.quest-layout__panel {
  position: relative;
  overflow: hidden;
}

.quest-layout__panel::before {
  content: '';
  position: absolute;
  top: 0;
  left: 1.5rem;
  right: 1.5rem;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(167, 210, 203, 0.18), rgba(135, 76, 98, 0.32), rgba(242, 211, 136, 0.2));
}

.quest-layout__panel--task {
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.14), transparent 28%),
    rgba(247, 251, 250, 0.92);
}
</style>
