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
        <p class="quest-layout__description">{{ quest.description }}</p>
        <div class="pill-row">
          <StatusBadge :status="status" />
          <span class="quest-layout__meta-pill">{{ attempts }} attempt{{ attempts === 1 ? '' : 's' }}</span>
          <span class="quest-layout__meta-pill">{{ Math.round(progressValue) }}% complete</span>
        </div>
      </div>

      <div class="stack-md">
        <div v-if="quest.heroArtwork?.length" class="quest-layout__art-stage" aria-hidden="true">
          <img
            v-for="item in quest.heroArtwork"
            :key="`${quest.id}-${item.src}-${item.className}`"
            class="quest-layout__art"
            :class="item.className"
            :src="item.src"
            :alt="item.alt || ''"
          />
        </div>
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

.quest-layout__description {
  margin: 0;
  max-width: 54ch;
  color: var(--color-text-soft);
  line-height: 1.7;
}

.quest-layout__meta-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.45rem 0.8rem;
  border-radius: 999px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.58);
  color: var(--color-primary);
  font-size: 0.82rem;
  font-weight: 800;
}

.quest-layout__art-stage {
  position: relative;
  min-height: 220px;
  overflow: hidden;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.42);
  background:
    radial-gradient(circle at top center, rgba(255, 255, 255, 0.64), rgba(247, 251, 250, 0.34)),
    linear-gradient(180deg, rgba(167, 210, 203, 0.14), rgba(255, 255, 255, 0.12)),
    rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(16px) saturate(135%);
  -webkit-backdrop-filter: blur(16px) saturate(135%);
}

.quest-layout__art {
  position: absolute;
  display: block;
  height: auto;
  max-width: none;
  pointer-events: none;
  filter: drop-shadow(0 16px 28px rgba(44, 32, 37, 0.14));
}

.quest-layout__art--king {
  bottom: 0;
  left: 50%;
  width: min(10rem, 28%);
  transform: translateX(-50%);
}

.quest-layout__art--merchant-a {
  bottom: 0;
  left: 4%;
  width: min(9rem, 24%);
}

.quest-layout__art--merchant-b {
  bottom: 0;
  right: 2%;
  width: min(10rem, 28%);
}

.quest-layout__art--team-a {
  bottom: 0;
  left: 8%;
  width: min(9rem, 24%);
}

.quest-layout__art--team-b {
  bottom: 0;
  right: 10%;
  width: min(9rem, 24%);
}

.quest-layout__art--ring {
  right: 1.2rem;
  top: 1rem;
  width: 4.8rem;
}

.quest-layout__art--castle {
  bottom: 0.8rem;
  left: 50%;
  width: min(9rem, 26%);
  transform: translateX(-50%);
  opacity: 0.34;
}

.quest-layout__art--clouds {
  top: 0.5rem;
  left: 50%;
  width: min(22rem, 120%);
  transform: translateX(-50%);
  opacity: 0.7;
}

.quest-layout__art--wise-mean {
  bottom: 0;
  left: 7%;
  width: min(10rem, 28%);
}

.quest-layout__art--prince {
  bottom: 0;
  right: 8%;
  width: min(8.5rem, 24%);
}

.quest-layout__art--wizard {
  bottom: 0;
  left: 8%;
  width: min(9rem, 25%);
}

.quest-layout__art--mode {
  bottom: 0;
  right: 5%;
  width: min(8rem, 21%);
}

.quest-layout__art--median {
  bottom: 0;
  left: 45%;
  width: min(7.6rem, 21%);
  transform: translateX(-50%);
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

@media (max-width: 640px) {
  .quest-layout__art-stage {
    min-height: 160px;
  }

  .quest-layout__art--ring,
  .quest-layout__art--clouds {
    display: none;
  }
}
</style>
