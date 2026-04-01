<script setup>
import QuestLabelCapsule from './QuestLabelCapsule.vue'
import ProgressBar from './ProgressBar.vue'
import SummaryCard from './SummaryCard.vue'

defineProps({
  quest: {
    type: Object,
    required: true
  },
  progressValue: {
    type: Number,
    default: 0
  }
})
</script>

<template>
  <section class="page-grid quest-layout">
    <section class="page-card section-card split-layout quest-layout__hero animate-fade-up" style="--delay: 0.02s">
      <div class="quest-layout__hero-copy">
        <div class="quest-layout__hero-topline">
          <QuestLabelCapsule :label="`Quest ${quest.order}`" />
          <span class="quest-layout__chapter-pill">{{ quest.chapterTag || 'Story Module' }}</span>
        </div>
        <div class="stack-sm">
          <h1 class="heading-lg quest-layout__title">{{ quest.pageTitle || quest.title }}</h1>
          <p v-if="quest.subtitle" class="quest-layout__subtitle">{{ quest.subtitle }}</p>
          <p v-if="quest.description" class="quest-layout__description">{{ quest.description }}</p>
        </div>
        <div class="quest-layout__progress">
          <span class="quest-layout__progress-label">Quest Progress</span>
          <ProgressBar :value="progressValue" label="Progress through this quest" />
        </div>
      </div>

      <div class="quest-layout__hero-side">
        <div v-if="quest.cardImage || quest.heroArtwork?.length" class="quest-layout__art-stage" aria-hidden="true">
          <img
            v-if="quest.cardImage"
            class="quest-layout__banner"
            :src="quest.cardImage"
            :alt="quest.title"
          />
          <img
            v-else
            v-for="item in quest.heroArtwork"
            :key="`${quest.id}-${item.src}-${item.className}`"
            class="quest-layout__art"
            :class="item.className"
            :src="item.src"
            :alt="item.alt || ''"
          />
        </div>
        <SummaryCard
          v-if="quest.showGuideCard !== false && (quest.guideTitle || quest.instruction || quest.flowSteps?.length)"
          :title="quest.guideTitle"
          :description="quest.instruction"
        >
          <ol v-if="quest.flowSteps?.length" class="quest-layout__flow">
            <li v-for="step in quest.flowSteps" :key="step">{{ step }}</li>
          </ol>
        </SummaryCard>
      </div>
    </section>

    <section class="page-card section-card stack-lg quest-layout__panel animate-fade-up" style="--delay: 0.08s">
      <SummaryCard
        :eyebrow="quest.storyEyebrow || ''"
        :title="quest.storyLead"
        :description="quest.storyHint || ''"
      >
        <slot name="story" />
      </SummaryCard>
    </section>

    <section class="page-card section-card stack-lg quest-layout__panel animate-fade-up" style="--delay: 0.14s">
      <SummaryCard
        :eyebrow="quest.dataEyebrow || ''"
        :title="quest.dataTitle || ''"
        :description="quest.dataHint || ''"
      >
        <slot name="data" />
      </SummaryCard>
    </section>

    <section
      class="page-card section-card stack-lg quest-layout__panel quest-layout__panel--task animate-fade-up"
      style="--delay: 0.2s"
    >
      <SummaryCard
        :eyebrow="quest.taskEyebrow || ''"
        :title="quest.task.title"
        :description="quest.task.prompt"
      >
        <slot name="task" />
      </SummaryCard>
    </section>
  </section>
</template>

<style scoped>
.quest-layout {
  position: relative;
  isolation: isolate;
}

.quest-layout::before,
.quest-layout::after {
  content: '';
  position: absolute;
  inset: auto;
  pointer-events: none;
  z-index: 0;
  border-radius: 50%;
  filter: blur(12px);
  opacity: 0.9;
}

.quest-layout::before {
  top: 0.4rem;
  left: -1.25rem;
  width: min(22vw, 220px);
  height: min(22vw, 220px);
  background: radial-gradient(circle, var(--quest-page-glow-a, rgba(242, 211, 136, 0.22)), transparent 70%);
}

.quest-layout::after {
  right: -0.8rem;
  top: 28%;
  width: min(20vw, 200px);
  height: min(20vw, 200px);
  background: radial-gradient(circle, var(--quest-page-glow-b, rgba(167, 210, 203, 0.22)), transparent 70%);
}

.quest-layout > * {
  position: relative;
  z-index: 1;
}

.quest-layout__hero {
  position: relative;
  overflow: hidden;
  align-items: stretch;
  background:
    radial-gradient(circle at top right, var(--quest-hero-glow-a, rgba(242, 211, 136, 0.22)), transparent 26%),
    radial-gradient(circle at bottom left, var(--quest-hero-glow-b, rgba(167, 210, 203, 0.18)), transparent 34%),
    linear-gradient(
      180deg,
      var(--quest-hero-top, rgba(255, 255, 255, 0.92)),
      var(--quest-hero-bottom, rgba(247, 251, 250, 0.86))
    ),
    var(--quest-hero-base, rgba(255, 255, 255, 0.72));
}

.quest-layout__hero::after {
  content: '';
  position: absolute;
  inset: auto -46px -52px auto;
  width: 170px;
  height: 170px;
  border-radius: 50%;
  background: var(--quest-hero-bubble, rgba(242, 211, 136, 0.18));
}

.quest-layout__hero-copy,
.quest-layout__hero-side {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.quest-layout__hero-copy {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.35rem;
}

.quest-layout__hero-topline {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  align-items: center;
}

.quest-layout__chapter-pill {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0.34rem 0.82rem;
  border-radius: 999px;
  border: 1px solid var(--quest-chip-border, rgba(135, 76, 98, 0.1));
  background: var(--quest-chip-bg, rgba(255, 255, 255, 0.7));
  color: var(--color-primary);
  font-size: 0.76rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-layout__hero-side {
  display: grid;
  align-content: start;
  gap: 1rem;
}

.quest-layout__title {
  max-width: 14ch;
  text-wrap: balance;
}

.quest-layout__subtitle {
  margin: 0;
  max-width: 40ch;
  color: var(--color-text-soft);
  font-size: clamp(1.02rem, 2.1vw, 1.22rem);
  line-height: 1.7;
}

.quest-layout__description {
  margin: 0;
  max-width: 54ch;
  color: var(--color-text-soft);
  line-height: 1.7;
}

.quest-layout__progress {
  display: grid;
  gap: 0.5rem;
}

.quest-layout__progress-label {
  color: var(--color-primary);
  font-size: 0.76rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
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
  min-height: 260px;
  overflow: hidden;
  border-radius: clamp(24px, 3vw, 30px);
  border: 1px solid var(--quest-art-border, rgba(135, 76, 98, 0.08));
  background:
    radial-gradient(circle at top right, var(--quest-art-glow, rgba(242, 211, 136, 0.14)), transparent 36%),
    linear-gradient(
      180deg,
      var(--quest-art-top, rgba(255, 255, 255, 0.94)),
      var(--quest-art-bottom, rgba(247, 251, 250, 0.76))
    ),
    var(--quest-art-base, rgba(255, 255, 255, 0.56));
  box-shadow: 0 18px 34px rgba(89, 122, 116, 0.1);
}

.quest-layout__banner {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 260px;
  object-fit: cover;
  object-position: center;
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
  background:
    linear-gradient(
      180deg,
      var(--quest-panel-top, rgba(255, 255, 255, 0.7)),
      var(--quest-panel-bottom, rgba(247, 251, 250, 0.58))
    ),
    var(--quest-panel-base, rgba(255, 255, 255, 0.46));
}

.quest-layout__panel::before {
  content: '';
  position: absolute;
  top: 0;
  left: 1.5rem;
  right: 1.5rem;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    var(--quest-panel-line-start, rgba(167, 210, 203, 0.18)),
    var(--quest-panel-line-mid, rgba(135, 76, 98, 0.32)),
    var(--quest-panel-line-end, rgba(242, 211, 136, 0.2))
  );
}

.quest-layout__panel::after {
  content: '';
  position: absolute;
  right: -28px;
  bottom: -36px;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--quest-panel-orb, rgba(255, 255, 255, 0.32)), transparent 72%);
  pointer-events: none;
}

.quest-layout__panel--task {
  background:
    radial-gradient(circle at top right, var(--quest-task-glow, rgba(242, 211, 136, 0.14)), transparent 28%),
    linear-gradient(
      180deg,
      var(--quest-task-top, rgba(247, 251, 250, 0.92)),
      var(--quest-task-bottom, rgba(255, 255, 255, 0.74))
    ),
    var(--quest-task-base, rgba(247, 251, 250, 0.82));
}

.quest-layout__flow {
  margin: 0;
  padding-left: 1.1rem;
  display: grid;
  gap: 0.55rem;
  color: var(--color-text);
  line-height: 1.65;
}

.quest-layout__flow li::marker {
  color: var(--quest-flow-marker, var(--color-primary));
  font-weight: 900;
}

@media (max-width: 640px) {
  .quest-layout__art-stage {
    min-height: 180px;
  }

  .quest-layout__banner {
    min-height: 180px;
  }

  .quest-layout__art--ring,
  .quest-layout__art--clouds {
    display: none;
  }
}
</style>
