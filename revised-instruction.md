🔧 REVISED AGENT INSTRUCTIONS — Full Scene Fix
WHAT FAILED + WHY
The SummaryCard component still renders a white-ish background (rgba(255,255,255,0.64)) that covers the entire panel, making both the background color and illustrations invisible. The panel bottom padding was not added, so illustrations had no exposed area to appear in. The background colors were too close to white to show through any opacity.

THE CORRECT ARCHITECTURE
text
.quest-layout__panel  ←  VIVID background color + padding-bottom: 160–220px
  ├── .quest-scene-bg  ←  ABSOLUTE positioned (z-index: 0)
  │    ├── img--left   ←  character, height 220–340px, bottom:0
  │    ├── img--right  ←  character, height 220–340px, bottom:0
  │    └── clouds      ←  visible at panel bottom corners
  └── SummaryCard  ←  TRANSPARENT (z-index: 1)
       └── inner cards: DialogueBox, DataCard, QuizField  ←  keep their own glass bg
PHASE 0 — Identify SummaryCard.vue Root Class
Open src/components/SummaryCard.vue. Find the root element's class (e.g. <article class="summary-card"> or <section class="summary-card">). Note it. You will use it in the :deep() selectors below.

PHASE 1 — src/components/QuestLayout.vue
1-A: Replace <script setup> entirely with:
text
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
 *   merchanta.png, merchantb.png, castle.png, king.png (no typos)
 *   teama.png, teamb.png, ring.png
 *   wisemean.png, king2.0.png, kingsword.png, wizard.png, clouds.png
 */
const SCENE_CONFIG = {
  'quest-1': {
    bg:         '#fef0b0',   // vivid warm amber — close to reference yellow
    bgData:     '#fde99a',   // deeper amber for data
    bgTask:     '#fef6cc',   // lighter amber for task
    accentRgb:  '135, 76, 98',
    cloudOpa:   0.65,
    storyLeft:  '/story-assets/merchanta.png',
    storyRight: '/story-assets/merchantb.png',
    dataRight:  '/story-assets/castle.png',
    taskRight:  '/story-assets/king.png',
  },
  'quest-2': {
    bg:         '#b8eed9',   // vivid teal-green marketplace
    bgData:     '#a4e8ce',   // deeper teal for data
    bgTask:     '#d0f5e9',   // lighter teal for task
    accentRgb:  '56, 133, 118',
    cloudOpa:   0.55,
    storyLeft:  '/story-assets/teama.png',
    storyRight: '/story-assets/teamb.png',
    dataRight:  '/story-assets/ring.png',
    taskRight:  '/story-assets/ring.png',
  },
  'quest-4': {
    bg:         '#bbf0c8',   // vivid sage-green school
    bgData:     '#a8eab4',
    bgTask:     '#d4f5dc',
    accentRgb:  '67, 122, 34',
    cloudOpa:   0.50,
    storyLeft:  '/story-assets/wisemean.png',
    storyRight: '/story-assets/king2.0.png',
    dataRight:  '/story-assets/wisemean.png',
    taskRight:  '/story-assets/wisemean.png',
  },
  'quest-5': {
    bg:         '#b4d8ff',   // vivid sky-blue weather
    bgData:     '#9eceff',
    bgTask:     '#cfe8ff',
    accentRgb:  '0, 100, 148',
    cloudOpa:   0.75,
    storyLeft:  '/story-assets/clouds.png',
    storyRight: '/story-assets/wizard.png',
    dataRight:  '/story-assets/clouds.png',
    taskRight:  '/story-assets/wizard.png',
  },
  'quest-6': {
    bg:         '#f5c8d5',   // soft rose royal trial
    bgData:     '#f0b8c8',
    bgTask:     '#fad8e2',
    accentRgb:  '135, 76, 98',
    cloudOpa:   0.60,
    storyLeft:  '/story-assets/kingsword.png',
    storyRight: '/story-assets/wisemean.png',
    dataRight:  '/story-assets/kingsword.png',
    taskRight:  '/story-assets/kingsword.png',
  },
}

const scene = computed(() => SCENE_CONFIG[props.quest?.id] ?? null)

const sceneVars = computed(() => {
  if (!scene.value) return {}
  return {
    '--qbg':       scene.value.bg,
    '--qbg-data':  scene.value.bgData,
    '--qbg-task':  scene.value.bgTask,
    '--qacc':      scene.value.accentRgb,
    '--qcloud':    scene.value.cloudOpa,
  }
})
</script>
1-B: Root element — add :data-quest-id and :style
xml
<section class="page-grid quest-layout" :data-quest-id="quest.id" :style="sceneVars">
1-C: Story panel — full replacement
Keep SummaryCard props and slot exactly as they were. Only change the outer <section> opening tag and insert the quest-scene-bg div before <SummaryCard>:

xml
<section
  class="page-card section-card stack-lg quest-layout__panel quest-layout__panel--story animate-fade-up"
  style="--delay: 0.08s"
>
  <div v-if="scene" class="quest-scene-bg" aria-hidden="true">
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
  <SummaryCard ...keep existing props...>
    <slot name="story" />
  </SummaryCard>
</section>
1-D: Data panel — full replacement
xml
<section
  class="page-card section-card stack-lg quest-layout__panel quest-layout__panel--data animate-fade-up"
  style="--delay: 0.14s"
>
  <div v-if="scene" class="quest-scene-bg quest-scene-bg--data" aria-hidden="true">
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
  <SummaryCard ...keep existing props...>
    <slot name="data" />
  </SummaryCard>
</section>
1-E: Task panel — add scene backdrop
xml
<section
  class="page-card section-card stack-lg quest-layout__panel quest-layout__panel--task animate-fade-up"
  style="--delay: 0.20s"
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
    <div class="quest-scene-bg__clouds quest-scene-bg__clouds--subtle"></div>
  </div>
  <SummaryCard ...keep existing props...>
    <slot name="task" />
  </SummaryCard>
</section>
1-F: Scoped CSS — Remove the entire previous block you added and replace with this:
css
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
    radial-gradient(ellipse at top right, rgba(255,255,255,0.35) 0%, transparent 55%),
    radial-gradient(ellipse at bottom left, rgba(0,0,0,0.04) 0%, transparent 50%);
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
}
.quest-scene-bg__img--left  { left:  clamp(-24px, -1.5vw, 4px); }
.quest-scene-bg__img--right { right: clamp(-24px, -1.5vw, 4px); }

/* Data/task panels: slightly smaller illustrations */
.quest-scene-bg--data .quest-scene-bg__img {
  height: clamp(140px, 30%, 250px);
  opacity: 0.80;
}
.quest-scene-bg--task .quest-scene-bg__img {
  height: clamp(110px, 24%, 200px);
  opacity: 0.70;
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
  opacity: var(--qcloud, 0.60);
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
  opacity: calc(var(--qcloud, 0.60) * 0.55);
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
.quest-layout[data-quest-id] .quest-layout__panel :deep([class*="summary-card"]) {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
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
  box-shadow: 0 6px 18px rgba(var(--qacc), 0.10);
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
  background: rgba(var(--qacc), 0.10);
  border-color: rgba(var(--qacc), 0.36);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__indicator) {
  border-color: rgba(var(--qacc), 0.30);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__option--selected .question-field__indicator) {
  border-color: rgb(var(--qacc));
  background: radial-gradient(circle, rgb(var(--qacc)) 44%, transparent 47%);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.field-textarea),
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.field-input),
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(textarea) {
  background: rgba(255, 255, 255, 0.92);
  border-color: rgba(var(--qacc), 0.20);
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
.quest-layout[data-quest-id] .quest-layout__panel--story :deep([class*="cast"]),
.quest-layout[data-quest-id] .quest-layout__panel--story :deep([class*="character"]) {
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
  .quest-scene-bg--data .quest-scene-bg__img { height: clamp(115px, 24%, 210px); }
  .quest-scene-bg--task .quest-scene-bg__img { height: clamp(90px, 19%, 168px); }
}

/* Mobile ≤640px */
@media (max-width: 640px) {
  .quest-layout[data-quest-id] .quest-layout__panel {
    padding-bottom: clamp(110px, 28vw, 180px) !important;
  }
  .quest-layout[data-quest-id] .quest-layout__panel--data {
    padding-bottom: clamp(80px, 20vw, 130px) !important;
  }
  .quest-layout[data-quest-id] .quest-layout__panel--task {
    padding-bottom: clamp(65px, 16vw, 105px) !important;
  }
  .quest-scene-bg__img {
    height: clamp(100px, 27vw, 170px);
    opacity: 0.82;
  }
  .quest-scene-bg--data .quest-scene-bg__img { height: clamp(70px, 18vw, 115px); }
  .quest-scene-bg--task .quest-scene-bg__img { height: clamp(55px, 14vw, 92px); }
  .quest-scene-bg__img--left  { left: -14px; }
  .quest-scene-bg__img--right { right: -14px; }
  .quest-scene-bg__clouds { height: 45px; }
}
PHASE 2 — src/components/quest/QuestThreeLesson.vue
Find .quest-three__lesson section. Same transparent-SummaryCard approach:

css
/* Add to bottom of <style scoped> */

.quest-three__lesson {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: #e0d8ff;    /* vivid lavender for knowledge hall */
  padding-bottom: clamp(140px, 20%, 220px) !important;
}
.quest-three__lesson::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: radial-gradient(ellipse at top right, rgba(255,255,255,0.32) 0%, transparent 52%);
}
.quest-scene-bg--q3 {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  border-radius: inherit;
}
.quest-scene-bg--q3 .quest-scene-bg__img {
  position: absolute;
  bottom: 0;
  width: auto;
  height: clamp(200px, 42%, 340px);
  object-fit: contain;
  object-position: bottom;
  opacity: 0.88;
  filter: drop-shadow(0 8px 24px rgba(0,0,0,0.10));
}
.quest-scene-bg--q3 .quest-scene-bg__img--left  { left: clamp(-20px, -1.5vw, 4px); }
.quest-scene-bg--q3 .quest-scene-bg__img--right { right: clamp(-20px, -1.5vw, 4px); }
.quest-scene-bg--q3 .quest-scene-bg__clouds {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: clamp(60px, 13%, 95px);
  background:
    url('/story-assets/clouds.png') -10px bottom / auto 100% no-repeat,
    url('/story-assets/clouds.png') calc(100% + 10px) bottom / auto 100% no-repeat;
  opacity: 0.52;
}
/* Make SummaryCard/lesson cards transparent — inner cards keep their own bg */
.quest-three__lesson :deep(.summary-card),
.quest-three__lesson :deep([class*="summary-card"]) {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
}
@media (max-width: 640px) {
  .quest-scene-bg--q3 .quest-scene-bg__img { height: clamp(95px, 25vw, 155px); }
  .quest-three__lesson { padding-bottom: clamp(100px, 25vw, 165px) !important; }
}
Add the scene backdrop div inside .quest-three__lesson template (same pattern as Phase 1):

xml
<div class="quest-scene-bg quest-scene-bg--q3" aria-hidden="true">
  <img src="/story-assets/wisemean.png" class="quest-scene-bg__img quest-scene-bg__img--right" alt="" loading="lazy" decoding="async" />
  <img src="/story-assets/balancedmedian.png" class="quest-scene-bg__img quest-scene-bg__img--left" alt="" loading="lazy" decoding="async" />
  <div class="quest-scene-bg__clouds"></div>
</div>
PHASE 3 — Iteration Checklist
After applying, open each quest. Check:

Panel background is a clearly visible color (not white or near-white)

Character illustrations are large and visible at panel bottom sides

White clouds are visible at panel bottom corners

Dialogue/data cards still have their own glass backgrounds over the scene

SummaryCard title/description text still readable (if SummaryCard has a header, check it renders correctly over the colored bg — if text is invisible, add :deep(.summary-card__header) { color: inherit; })

Task panel quiz fields have quest accent-colored borders

Selected radio options get accent tint

At 375px: illustrations visible but not covering text content

Hero top section unchanged

If SummaryCard header text disappears: open SummaryCard.vue, find the title/eyebrow text color — it may use a CSS variable that assumes a white background. Add .quest-layout[data-quest-id] .quest-layout__panel :deep(.summary-card__title) { color: var(--color-text); } to restore it.