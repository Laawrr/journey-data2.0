<script setup>
import { computed } from 'vue'
import QuestLabelCapsule from './QuestLabelCapsule.vue'
import ProgressBar from './ProgressBar.vue'
import SummaryCard from './SummaryCard.vue'

const props = defineProps({
  quest: { type: Object, required: true },
  progressValue: { type: Number, default: 0 }
})

/**
 * Per-quest immersive scene configuration.
 * bg/bgData/bgTask = vivid, saturated background colors (not pastels).
 * All image paths reference /public/ folder assets that already exist.
 * Verified paths from src/data/storyArtwork.js:
 *   merchant_a.png, merchant_b.png, castle.png, king.png
 *   team_a.png, team_b.png, ring.png
 *   wise_mean.png, king2.0.png, king_sword.png, wizard.png, clouds.png
 */
const SCENE_CONFIG = {
  'quest-1': {
    bg: '#fef0b0',
    bgData: '#fde99a',
    bgTask: '#fef6cc',
    accentRgb: '135, 76, 98',
    cloudOpa: 0.65,
    storyLeft: '/story-assets/merchant_a.png',
    storyRight: '/story-assets/merchant_b.png',
    dataRight: '/story-assets/castle.png',
    taskRight: '/story-assets/king.png'
  },
  'quest-2': {
    bg: '#b8eed9',
    bgData: '#a4e8ce',
    bgTask: '#d0f5e9',
    accentRgb: '56, 133, 118',
    cloudOpa: 0.55,
    storyLeft: '/story-assets/team_a.png',
    storyRight: '/story-assets/team_b.png',
    dataRight: '/story-assets/ring.png',
    taskRight: '/story-assets/ring.png'
  },
  'quest-4': {
    bg: '#bbf0c8',
    bgData: '#a8eab4',
    bgTask: '#d4f5dc',
    accentRgb: '67, 122, 34',
    cloudOpa: 0.5,
    storyLeft: '/story-assets/section euclid.png',
    storyRight: '/story-assets/section pascal.png',
    dataRight: '/story-assets/wiseman.png',
    taskRight: '/story-assets/wiseman.png'
  },
  'quest-5': {
    bg: '#b4d8ff',
    bgData: '#9eceff',
    bgTask: '#cfe8ff',
    accentRgb: '0, 100, 148',
    cloudOpa: 0.75,
    storyLeft: '/story-assets/clouds.png',
    storyRight: '/story-assets/wizard.png',
    dataRight: '/story-assets/clouds.png',
    taskRight: '/story-assets/wizard.png'
  },
  'quest-6': {
    bg: '#f5c8d5',
    bgData: '#f0b8c8',
    bgTask: '#fad8e2',
    accentRgb: '135, 76, 98',
    cloudOpa: 0.6,
    storyLeft: '/story-assets/king_sword.png',
    storyRight: '/story-assets/wise_mean.png',
    dataRight: '/story-assets/king_sword.png',
    taskRight: '/story-assets/king_sword.png'
  }
}

const scene = computed(() => SCENE_CONFIG[props.quest?.id] ?? null)

// Inject CSS custom properties for per-quest theming into the root element
const sceneVars = computed(() => {
  if (!scene.value) return {}
  return {
    '--qbg': scene.value.bg,
    '--qbg-data': scene.value.bgData,
    '--qbg-task': scene.value.bgTask,
    '--qacc': scene.value.accentRgb,
    '--qcloud': scene.value.cloudOpa
  }
})
</script>

<template>
  <section
    class="page-grid quest-layout"
    :data-quest-id="quest.id"
    :style="sceneVars"
  >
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

    <section
      class="page-card section-card stack-lg quest-layout__panel quest-layout__panel--story animate-fade-up"
      style="--delay: 0.08s"
    >
      <!-- SCENE BACKDROP: decorative only, aria-hidden (Quest 2 story uses inline layout instead) -->
      <div v-if="scene && quest.id !== 'quest-2'" class="quest-scene-bg" aria-hidden="true">
        <img
          v-if="scene.storyLeft"
          :src="scene.storyLeft"
          class="quest-scene-bg__img quest-scene-bg__img--left"
          alt=""
          loading="lazy"
          decoding="async"
        />
        <img
          v-if="scene.storyRight"
          :src="scene.storyRight"
          class="quest-scene-bg__img quest-scene-bg__img--right"
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div class="quest-scene-bg__clouds"></div>
      </div>
      <!-- FOREGROUND: existing SummaryCard + slot untouched -->
      <SummaryCard
        :class="quest.id === 'quest-2' ? 'quest-layout__story-summary--quest2' : undefined"
        :eyebrow="quest.id === 'quest-2' ? '' : quest.storyEyebrow || ''"
        :title="quest.id === 'quest-2' ? '' : quest.storyLead"
        :description="quest.id === 'quest-2' ? '' : quest.storyHint || quest.storyNote || ''"
      >
        <slot name="story" />
      </SummaryCard>
    </section>

    <section
      v-if="quest.id !== 'quest-2' && quest.id !== 'quest-1' && quest.id !== 'quest-6'"
      class="page-card section-card stack-lg quest-layout__panel quest-layout__panel--data animate-fade-up"
      style="--delay: 0.14s"
    >
      <!-- Quest 4 / 5 data panels: no decorative scene layer (clean reading layout in slot) -->
      <div
        v-if="scene && quest.id !== 'quest-4' && quest.id !== 'quest-5'"
        class="quest-scene-bg quest-scene-bg--data"
        aria-hidden="true"
      >
        <img
          v-if="scene.dataRight"
          :src="scene.dataRight"
          class="quest-scene-bg__img quest-scene-bg__img--right"
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div class="quest-scene-bg__clouds quest-scene-bg__clouds--subtle"></div>
      </div>
      <SummaryCard
        :eyebrow="quest.id === 'quest-4' || quest.id === 'quest-5' ? '' : quest.dataEyebrow || ''"
        :title="quest.id === 'quest-4' || quest.id === 'quest-5' ? '' : quest.dataTitle || ''"
        :description="quest.id === 'quest-4' || quest.id === 'quest-5' ? '' : quest.dataHint || ''"
      >
        <slot name="data" />
      </SummaryCard>
    </section>

    <section
      class="page-card section-card stack-lg quest-layout__panel quest-layout__panel--task animate-fade-up"
      :style="{ '--delay': quest.id === 'quest-1' ? '0.14s' : '0.20s' }"
    >
      <div v-if="scene" class="quest-scene-bg quest-scene-bg--task" aria-hidden="true">
        <img
          v-if="scene.taskRight"
          :src="scene.taskRight"
          class="quest-scene-bg__img quest-scene-bg__img--right"
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div class="quest-scene-bg__clouds quest-scene-bg__clouds--bottom"></div>
      </div>
      <!-- existing SummaryCard + slot content: DO NOT CHANGE -->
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
  align-items: baseline;
}

.quest-layout__chapter-pill {
  display: inline-flex;
  align-items: center;
  min-height: 2.25rem;
  padding: 0.44rem 0.95rem;
  border-radius: 999px;
  border: 1px solid var(--quest-chip-border, rgba(135, 76, 98, 0.1));
  background: var(--quest-chip-bg, rgba(255, 255, 255, 0.7));
  color: var(--color-primary);
  font-size: 0.8rem;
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

/* Quest 4: Wise Mean between Section Euclid (team-a) and Section Pascal (team-b) */
.quest-layout__art--quest4-wiseman {
  bottom: 0;
  left: 50%;
  width: min(8.5rem, 23%);
  transform: translateX(-50%);
  z-index: 1;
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

  .quest-layout__art--quest4-wiseman {
    width: min(6.5rem, 28%);
    bottom: 0.15rem;
  }

  .quest-layout[data-quest-id='quest-4'] .quest-layout__art--team-a {
    left: 2%;
    width: min(7rem, 30%);
  }

  .quest-layout[data-quest-id='quest-4'] .quest-layout__art--team-b {
    right: 2%;
    width: min(7rem, 30%);
  }
}

/* ═══════════════════════════════════════════════════════════════════════
   QUEST IMMERSIVE SCENE — Final Architecture
   Key principle: SummaryCard is transparent (layout only).
   Inner dialogue/data cards retain their own glass backgrounds.
   Vivid panel bg + large illustrations form the visible "stage."
═══════════════════════════════════════════════════════════════════════ */

/* 1. PANEL: vivid background + bottom padding exposes illustrations */
.quest-layout[data-quest-id] .quest-layout__panel {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: var(--qbg, var(--color-surface));
  /* padding-bottom creates a visible stage floor for illustrations */
  padding-bottom: clamp(150px, 22%, 230px) !important;
}
.quest-layout[data-quest-id] .quest-layout__panel--data {
  background: var(--qbg-data, var(--color-surface));
  padding-bottom: clamp(110px, 16%, 180px) !important;
}

/* Quest 4 Instructions: no bottom “stage” for hidden scene art */
.quest-layout[data-quest-id='quest-4'] .quest-layout__panel--data {
  padding-bottom: clamp(1rem, 3vw, 1.5rem) !important;
}

.quest-layout[data-quest-id='quest-4'] .quest-layout__panel--data::after {
  display: none;
}

.quest-layout[data-quest-id='quest-5'] .quest-layout__panel--data {
  padding-bottom: clamp(1rem, 3vw, 1.5rem) !important;
}

.quest-layout[data-quest-id='quest-5'] .quest-layout__panel--data::after {
  display: none;
}
.quest-layout[data-quest-id] .quest-layout__panel--task {
  background: var(--qbg-task, var(--color-surface));
  padding-bottom: clamp(90px, 13%, 150px) !important;
}

/* 2. ACCENT RADIAL OVERLAY — subtle corner glow for depth */
.quest-layout[data-quest-id] .quest-layout__panel::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  border-radius: inherit;
  background:
    radial-gradient(ellipse at top right, rgba(255, 255, 255, 0.35) 0%, transparent 55%),
    radial-gradient(ellipse at bottom left, rgba(0, 0, 0, 0.04) 0%, transparent 50%);
}

/* 3. SCENE BACKDROP CONTAINER */
.quest-scene-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  border-radius: inherit;
}

/* 4. CHARACTER ILLUSTRATIONS — large, docked to bottom sides */
.quest-scene-bg__img {
  position: absolute;
  bottom: 0;
  width: auto;
  height: clamp(220px, 46%, 360px);
  object-fit: contain;
  object-position: bottom center;
  opacity: 0.92;
  filter: drop-shadow(0 8px 28px rgba(0, 0, 0, 0.12));
  transition: opacity 250ms ease;
  /* Keep art in the “stage” zone: fade out toward the reading area */
  -webkit-mask-image: linear-gradient(
    to top,
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 1) 62%,
    rgba(0, 0, 0, 0) 100%
  );
  mask-image: linear-gradient(
    to top,
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 1) 62%,
    rgba(0, 0, 0, 0) 100%
  );
}

@supports not (mask-image: linear-gradient(to top, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0))) {
  .quest-scene-bg__img {
    /* No mask support: reduce size/contrast so reading stays clear */
    height: clamp(180px, 40%, 300px);
    opacity: 0.72;
  }
  .quest-scene-bg--data .quest-scene-bg__img,
  .quest-scene-bg--task .quest-scene-bg__img {
    opacity: 0.62;
  }
}
.quest-scene-bg__img--left {
  left: clamp(-24px, -1.5vw, 4px);
}
.quest-scene-bg__img--right {
  right: clamp(-24px, -1.5vw, 4px);
}

/* Data/task panels: slightly smaller illustrations */
.quest-scene-bg--data .quest-scene-bg__img {
  height: clamp(140px, 30%, 250px);
  opacity: 0.8;
}
.quest-scene-bg--task .quest-scene-bg__img {
  height: clamp(110px, 24%, 200px);
  opacity: 0.7;
}

/* 5. CLOUDS — bottom corners, prominent */
.quest-scene-bg__clouds {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: clamp(65px, 15%, 110px);
  background:
    url('/story-assets/clouds.png') -10px bottom / auto 100% no-repeat,
    url('/story-assets/clouds.png') calc(100% + 10px) bottom / auto 100% no-repeat;
  opacity: var(--qcloud, 0.6);
  /* Mirror the right cloud */
  transform: scaleX(1);
}
/* Flip the second cloud instance so it faces the right direction */
.quest-scene-bg__clouds::after {
  content: '';
  position: absolute;
  inset: 0;
  background: url('/story-assets/clouds.png') right bottom / auto 100% no-repeat;
  transform: scaleX(-1);
  opacity: 0.85;
}
.quest-scene-bg__clouds--subtle {
  opacity: calc(var(--qcloud, 0.6) * 0.55);
  height: clamp(45px, 10%, 75px);
}

/* 6. ══ CRITICAL ══ SummaryCard → TRANSPARENT
   This makes the card a layout-only wrapper.
   Inner dialogue/data/quiz cards retain their own glass backgrounds.
   Replace .summary-card with the actual root class from SummaryCard.vue (Phase 0). */
.quest-layout[data-quest-id] .quest-layout__panel :deep(.summary-card) {
  position: relative;
  z-index: 1;
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

/* Also target by common alternative class names as fallback */
.quest-layout[data-quest-id] .quest-layout__panel :deep([class*='summary-card']) {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
}

/* Story panel: consistent horizontal inset for dialogue threads (Quest 2 baseline, all quests) */
.quest-layout[data-quest-id] .quest-layout__panel--story.section-card {
  padding-inline: clamp(0.6rem, 1.75vw, 1.05rem);
}

.quest-layout[data-quest-id='quest-2']
  .quest-layout__panel--story
  :deep(.summary-card.quest-layout__story-summary--quest2) {
  padding-inline: clamp(0.35rem, 1.1vw, 0.55rem);
  padding-block: 1rem;
}

/* 7. INNER CARDS — dialogue boxes, data cards retain glass look */
/* DialogueBox bodies already have rgba(255,255,255,0.75–0.96) — keep them */
/* Just ensure they sit above the scene layer */
.quest-layout[data-quest-id] .quest-layout__panel :deep(.dialogue-box),
.quest-layout[data-quest-id] .quest-layout__panel :deep(.dialogue-panel),
.quest-layout[data-quest-id] .quest-layout__panel :deep(.question-field),
.quest-layout[data-quest-id] .quest-layout__panel :deep(.quest-solution__section) {
  position: relative;
  z-index: 1;
}

/* 8. QUEST-SPECIFIC QUIZ STYLING — accent colors on task panel elements */
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field) {
  background: rgba(255, 255, 255, 0.88);
  border-color: rgba(var(--qacc), 0.18);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field:hover) {
  border-color: rgba(var(--qacc), 0.32);
  box-shadow: 0 6px 18px rgba(var(--qacc), 0.1);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__number) {
  color: rgb(var(--qacc));
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__option) {
  background: rgba(255, 255, 255, 0.85);
  border-color: rgba(var(--qacc), 0.14);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__option:hover) {
  border-color: rgba(var(--qacc), 0.28);
  background: rgba(var(--qacc), 0.05);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__option--selected) {
  background: rgba(var(--qacc), 0.1);
  border-color: rgba(var(--qacc), 0.36);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__indicator) {
  border-color: rgba(var(--qacc), 0.3);
}
.quest-layout[data-quest-id]
  .quest-layout__panel--task
  :deep(.question-field__option--selected .question-field__indicator) {
  border-color: rgb(var(--qacc));
  background: radial-gradient(circle, rgb(var(--qacc)) 44%, transparent 47%);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.field-textarea),
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.field-input),
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(textarea) {
  background: rgba(255, 255, 255, 0.92);
  border-color: rgba(var(--qacc), 0.2);
  border-radius: 12px;
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.field-textarea:focus),
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(textarea:focus) {
  border-color: rgba(var(--qacc), 0.52);
  box-shadow: 0 0 0 3px rgba(var(--qacc), 0.12);
  outline: none;
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.quiz-launcher__detail-card) {
  background: rgba(255, 255, 255, 0.82);
  border-color: rgba(var(--qacc), 0.15);
}

/* 9. CAST CARDS (character selector row at top of story panel) */
.quest-layout[data-quest-id] .quest-layout__panel--story :deep([class*='cast']),
.quest-layout[data-quest-id] .quest-layout__panel--story :deep([class*='character']) {
  position: relative;
  z-index: 1;
}

/* ═══════════════════════════════════════════════════════════════════════
   RESPONSIVE
═══════════════════════════════════════════════════════════════════════ */

/* Tablet 641–1024px */
@media (min-width: 641px) and (max-width: 1024px) {
  .quest-scene-bg__img {
    height: clamp(170px, 35%, 290px);
  }
  .quest-scene-bg--data .quest-scene-bg__img {
    height: clamp(115px, 24%, 210px);
  }
  .quest-scene-bg--task .quest-scene-bg__img {
    height: clamp(90px, 19%, 168px);
  }
}

/* Mobile ≤640px */
@media (max-width: 640px) {
  .quest-layout[data-quest-id] .quest-layout__panel {
    padding-bottom: clamp(110px, 28vw, 180px) !important;
  }
  .quest-layout[data-quest-id] .quest-layout__panel--data {
    padding-bottom: clamp(80px, 20vw, 130px) !important;
  }
  .quest-layout[data-quest-id='quest-4'] .quest-layout__panel--data {
    padding-bottom: clamp(1rem, 4vw, 1.35rem) !important;
  }
  .quest-layout[data-quest-id='quest-5'] .quest-layout__panel--data {
    padding-bottom: clamp(1rem, 4vw, 1.35rem) !important;
  }
  .quest-layout[data-quest-id] .quest-layout__panel--task {
    padding-bottom: clamp(65px, 16vw, 105px) !important;
  }
  .quest-scene-bg__img {
    height: clamp(100px, 27vw, 170px);
    opacity: 0.82;
  }
  .quest-scene-bg--data .quest-scene-bg__img {
    height: clamp(70px, 18vw, 115px);
  }
  .quest-scene-bg--task .quest-scene-bg__img {
    height: clamp(55px, 14vw, 92px);
  }
  .quest-scene-bg__img--left {
    left: -14px;
  }
  .quest-scene-bg__img--right {
    right: -14px;
  }
  .quest-scene-bg__clouds {
    height: 45px;
  }
}
</style>
