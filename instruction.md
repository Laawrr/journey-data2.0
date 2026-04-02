🏛 AGENT INSTRUCTIONS — Quest Section Immersive Scene Redesign
YOUR ROLE
You are a Senior UI/UX Architect. Your task is a targeted visual overhaul of the quest content sections in a Vue 3 app. You will produce large, story-scene-style section panels with prominent character illustrations, atmospheric backgrounds, clouds, and themed quiz styling. You do not modify any business logic, routing, stores, services, or the hero/header sections. Work file by file, test after each file, refine, and do not stop until all sections pass the visual checklist at the end.

REFERENCE GOAL
Each of the three quest content panels (story, data, task) must show:

A distinctly warm/colored solid background — not a subtle white tint

Large character/scene illustrations (200–320px height) docked at the panel sides

White decorative clouds visible at the panel's bottom corners

A frosted glass card effect on SummaryCard so the scene bleeds through

Quiz elements (question fields, textareas, option buttons) styled with the quest's accent color

Fully responsive at 375px, 768px, and 1024px+

PHASE 0 — Pre-flight Check (Do First)
Open src/components/SummaryCard.vue. Find the root element. Note the class name on it (likely .summary-card or .page-card). You will use this exact class in :deep() selectors in Phase 1. If the root uses multiple classes, note all of them.

PHASE 1 — src/components/QuestLayout.vue
1-A. Replace <script setup> entirely with:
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

// Per-quest immersive scene configuration
// Images reference /public/ folder paths (already exist in the project)
const SCENE_CONFIG = {
  'quest-1': {
    bg: '#fef8e4',
    bgData: '#fdf4d4',
    bgTask: '#fefbee',
    accentRgb: '135, 76, 98',
    cloudOpacity: 0.60,
    storyLeft:  '/story-assets/merchanta.png',
    storyRight: '/story-assets/merchantb.png',
    dataRight:  '/story-assets/castle.png',
    taskRight:  '/story-assets/king.png',
  },
  'quest-2': {
    bg: '#e8faf4',
    bgData: '#ddf6ed',
    bgTask: '#eefbf6',
    accentRgb: '56, 133, 118',
    cloudOpacity: 0.50,
    storyLeft:  '/story-assets/teama.png',
    storyRight: '/story-assets/teamb.png',
    dataRight:  '/story-assets/ring.png',
    taskRight:  '/story-assets/ring.png',
  },
  'quest-4': {
    bg: '#edf7ee',
    bgData: '#e2f4e4',
    bgTask: '#f2f9f3',
    accentRgb: '67, 122, 34',
    cloudOpacity: 0.45,
    storyLeft:  '/story-assets/wisemean.png',
    storyRight: '/story-assets/king2.0.png',
    dataRight:  '/story-assets/wisemean.png',
    taskRight:  '/story-assets/wisemean.png',
  },
  'quest-5': {
    bg: '#e6f3ff',
    bgData: '#daeeff',
    bgTask: '#eef6ff',
    accentRgb: '0, 100, 148',
    cloudOpacity: 0.70,
    storyLeft:  '/story-assets/clouds.png',
    storyRight: '/story-assets/wizard.png',
    dataRight:  '/story-assets/clouds.png',
    taskRight:  '/story-assets/wizard.png',
  },
  'quest-6': {
    bg: '#fdf0f2',
    bgData: '#fce6ea',
    bgTask: '#fef5f6',
    accentRgb: '135, 76, 98',
    cloudOpacity: 0.55,
    storyLeft:  '/story-assets/kingsword.png',
    storyRight: '/story-assets/wisemean.png',
    dataRight:  '/story-assets/kingsword.png',
    taskRight:  '/story-assets/kingsword.png',
  },
}

const scene = computed(() => SCENE_CONFIG[props.quest?.id] ?? null)

// Inject CSS custom properties for per-quest theming into the root element
const sceneVars = computed(() => {
  if (!scene.value) return {}
  return {
    '--qbg':        scene.value.bg,
    '--qbg-data':   scene.value.bgData,
    '--qbg-task':   scene.value.bgTask,
    '--qacc':       scene.value.accentRgb,
    '--qcloud-opacity': scene.value.cloudOpacity,
  }
})
</script>
1-B. Template Changes
Root element — find <section class="page-grid quest-layout"> and change to:

xml
<section
  class="page-grid quest-layout"
  :data-quest-id="quest.id"
  :style="sceneVars"
>
Story panel — find the first quest-layout__panel section (contains the dialogue/story slot). Replace the entire <section ...> opening tag and add the scene backdrop immediately inside it, before <SummaryCard>. The result must look like this:

xml
<section
  class="page-card section-card stack-lg quest-layout__panel quest-layout__panel--story animate-fade-up"
  style="--delay: 0.08s"
>
  <!-- SCENE BACKDROP: decorative only, aria-hidden -->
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
  <!-- FOREGROUND: existing SummaryCard + slot untouched -->
  <SummaryCard ...existing props...>
    <slot name="story" />
  </SummaryCard>
</section>
Data panel — find the second quest-layout__panel (contains the data slot). Apply same pattern:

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
  <SummaryCard ...existing props...>
    <slot name="data" />
  </SummaryCard>
</section>
Task panel — find the quest-layout__panel--task section. Apply same pattern:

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
    <div class="quest-scene-bg__clouds quest-scene-bg__clouds--bottom"></div>
  </div>
  <!-- existing SummaryCard + slot content: DO NOT CHANGE -->
  <SummaryCard ...existing props...>
    <slot name="task" />
  </SummaryCard>
</section>
1-C. Scoped CSS — Append this entire block at the bottom of <style scoped>
css
/* ═══════════════════════════════════════════════════════════════════════
   IMMERSIVE QUEST SCENE PANELS
   Applies only when data-quest-id is present (quests 1,2,4,5,6)
   Hero section (.quest-layout__hero) is intentionally excluded.
═══════════════════════════════════════════════════════════════════════ */

/* 1. PANEL BASE — stacking context + quest background color */
.quest-layout[data-quest-id] .quest-layout__panel {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: var(--qbg, var(--color-surface));
  transition: background 350ms ease;
}
.quest-layout[data-quest-id] .quest-layout__panel--data {
  background: var(--qbg-data, var(--color-surface));
}
.quest-layout[data-quest-id] .quest-layout__panel--task {
  background: var(--qbg-task, var(--color-surface));
}

/* 2. ACCENT RADIAL TINT (top-right corner glow) */
.quest-layout[data-quest-id] .quest-layout__panel::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  border-radius: inherit;
  background: radial-gradient(
    ellipse at top right,
    rgba(var(--qacc, 135, 76, 98), 0.10) 0%,
    transparent 55%
  );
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

/* 4. CHARACTER ILLUSTRATIONS — large, docked to panel bottom sides */
.quest-scene-bg__img {
  position: absolute;
  bottom: 0;
  width: auto;
  /* clamp(min, preferred, max) — scales between viewport sizes */
  height: clamp(180px, 40%, 320px);
  object-fit: contain;
  object-position: bottom center;
  opacity: 0.88;
  filter: drop-shadow(0 6px 20px rgba(0, 0, 0, 0.10));
  transition: opacity 250ms ease;
}
.quest-scene-bg__img--left {
  left: clamp(-28px, -2vw, 0px);
  transform-origin: bottom left;
}
.quest-scene-bg__img--right {
  right: clamp(-28px, -2vw, 0px);
  transform-origin: bottom right;
}

/* Smaller images for data + task panels (structural balance) */
.quest-scene-bg--data .quest-scene-bg__img {
  height: clamp(120px, 28%, 220px);
  opacity: 0.65;
}
.quest-scene-bg--task .quest-scene-bg__img {
  height: clamp(90px, 22%, 175px);
  opacity: 0.50;
}

/* 5. CLOUDS — decorative white cloud shapes at bottom corners */
.quest-scene-bg__clouds {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: clamp(55px, 13%, 95px);
  background:
    url('/story-assets/clouds.png') left bottom / auto 100% no-repeat,
    url('/story-assets/clouds.png') right bottom / auto 100% no-repeat;
  opacity: var(--qcloud-opacity, 0.55);
}
.quest-scene-bg__clouds--subtle { opacity: calc(var(--qcloud-opacity, 0.55) * 0.55); }
.quest-scene-bg__clouds--bottom { opacity: calc(var(--qcloud-opacity, 0.55) * 0.40); }

/* 6. SUMMARY CARD GLASS EFFECT
   Replace root class below with the actual class found in SummaryCard.vue (Phase 0).
   Use BOTH .summary-card AND .page-card as fallback to ensure it catches the component. */
.quest-layout[data-quest-id] .quest-layout__panel :deep(.summary-card),
.quest-layout[data-quest-id] .quest-layout__panel :deep(.page-card.section-card) {
  position: relative;
  z-index: 1;
  background: rgba(255, 255, 255, 0.64) !important;
  backdrop-filter: blur(16px) saturate(145%);
  -webkit-backdrop-filter: blur(16px) saturate(145%);
  border: 1px solid rgba(255, 255, 255, 0.58) !important;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04) !important;
}

/* ═══════════════════════════════════════════════════════════════════════
   QUIZ / TASK SECTION — per-quest themed question styling
═══════════════════════════════════════════════════════════════════════ */

/* Question field cards */
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field) {
  background: rgba(255, 255, 255, 0.86);
  border-color: rgba(var(--qacc), 0.14);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition:
    border-color 180ms ease,
    box-shadow 180ms ease,
    transform 180ms ease;
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field:hover) {
  border-color: rgba(var(--qacc), 0.28);
  box-shadow: 0 8px 22px rgba(var(--qacc), 0.09);
}

/* Question number badge */
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__number) {
  color: rgb(var(--qacc));
}

/* Radio / checkbox option buttons */
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__option) {
  background: rgba(255, 255, 255, 0.82);
  border-color: rgba(var(--qacc), 0.12);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__option:hover) {
  border-color: rgba(var(--qacc), 0.26);
  background: rgba(var(--qacc), 0.04);
  box-shadow: 0 8px 18px rgba(var(--qacc), 0.07);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__option--selected) {
  background: rgba(var(--qacc), 0.08);
  border-color: rgba(var(--qacc), 0.34);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__indicator) {
  border-color: rgba(var(--qacc), 0.28);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field__option--selected .question-field__indicator) {
  border-color: rgb(var(--qacc));
  background: radial-gradient(circle, rgb(var(--qacc)) 45%, transparent 48%);
}

/* Textarea + text input fields */
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.field-textarea),
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.field-input),
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(textarea),
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(input[type="text"]) {
  background: rgba(255, 255, 255, 0.90);
  border-color: rgba(var(--qacc), 0.18);
  border-radius: 12px;
  transition: border-color 180ms ease, box-shadow 180ms ease;
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.field-textarea:focus),
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.field-input:focus),
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(textarea:focus),
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(input[type="text"]:focus) {
  border-color: rgba(var(--qacc), 0.50);
  box-shadow: 0 0 0 3px rgba(var(--qacc), 0.10);
  outline: none;
}

/* Quiz launcher detail cards */
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.quiz-launcher__detail-card) {
  background: rgba(255, 255, 255, 0.78);
  border-color: rgba(var(--qacc), 0.14);
  backdrop-filter: blur(8px);
}

/* Correct / incorrect feedback states — retain semantic color but add quest tint */
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field--correct) {
  border-color: rgba(66, 133, 104, 0.32);
  background: rgba(167, 210, 203, 0.12);
}
.quest-layout[data-quest-id] .quest-layout__panel--task :deep(.question-field--incorrect) {
  border-color: rgba(181, 84, 84, 0.24);
  background: rgba(181, 84, 84, 0.05);
}

/* ═══════════════════════════════════════════════════════════════════════
   RESPONSIVE BREAKPOINTS
═══════════════════════════════════════════════════════════════════════ */

/* Tablet: 641px – 1024px */
@media (min-width: 641px) and (max-width: 1024px) {
  .quest-scene-bg__img {
    height: clamp(140px, 32%, 260px);
  }
  .quest-scene-bg--data .quest-scene-bg__img {
    height: clamp(100px, 22%, 180px);
  }
  .quest-scene-bg--task .quest-scene-bg__img {
    height: clamp(75px, 18%, 145px);
  }
}

/* Mobile: ≤ 640px */
@media (max-width: 640px) {
  /* Smaller illustrations on mobile — still visible, not dominant */
  .quest-scene-bg__img {
    height: clamp(95px, 26vw, 160px);
    opacity: 0.72;
  }
  .quest-scene-bg--data .quest-scene-bg__img {
    height: clamp(65px, 17vw, 110px);
    opacity: 0.55;
  }
  .quest-scene-bg--task .quest-scene-bg__img {
    height: clamp(50px, 14vw, 90px);
    opacity: 0.42;
  }
  /* Push images slightly further off-edge on small screens */
  .quest-scene-bg__img--left  { left:  -18px; }
  .quest-scene-bg__img--right { right: -18px; }

  /* Thinner clouds on mobile */
  .quest-scene-bg__clouds {
    height: 40px;
    opacity: calc(var(--qcloud-opacity, 0.55) * 0.75);
  }

  /* Ensure SummaryCard doesn't overlap illustrations awkwardly */
  .quest-layout[data-quest-id] .quest-layout__panel :deep(.summary-card),
  .quest-layout[data-quest-id] .quest-layout__panel :deep(.page-card.section-card) {
    margin-bottom: clamp(80px, 22vw, 130px);
  }
}
PHASE 2 — src/components/quest/QuestThreeLesson.vue
Quest 3 uses its own layout. Open this file.

Step 2-A: Find the root <section class="quest-three-page ...">. Add :data-quest-id="'quest-3'" to it.

Step 2-B: Find .quest-three__lesson section in the template. Add a scene backdrop div immediately inside it, as the first child:

xml
<div class="quest-scene-bg quest-scene-bg--q3" aria-hidden="true">
  <img
    src="/story-assets/wisemean.png"
    class="quest-scene-bg__img quest-scene-bg__img--right"
    alt=""
    loading="lazy"
    decoding="async"
  />
  <img
    src="/story-assets/balancedmedian.png"
    class="quest-scene-bg__img quest-scene-bg__img--left"
    alt=""
    loading="lazy"
    decoding="async"
  />
  <div class="quest-scene-bg__clouds"></div>
</div>
Step 2-C: Append to <style scoped> in this file:

css
/* Quest 3 immersive scene */
.quest-three__lesson {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: #f2eeff;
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
  height: clamp(160px, 36%, 290px);
  object-fit: contain;
  object-position: bottom center;
  opacity: 0.80;
  filter: drop-shadow(0 6px 20px rgba(0, 0, 0, 0.09));
}
.quest-scene-bg--q3 .quest-scene-bg__img--left  { left:  clamp(-24px, -2vw, 0px); }
.quest-scene-bg--q3 .quest-scene-bg__img--right { right: clamp(-24px, -2vw, 0px); }
.quest-scene-bg--q3 .quest-scene-bg__clouds {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: clamp(50px, 11%, 85px);
  background:
    url('/story-assets/clouds.png') left bottom / auto 100% no-repeat,
    url('/story-assets/clouds.png') right bottom / auto 100% no-repeat;
  opacity: 0.50;
}
/* Glass on quest-three lesson cards */
.quest-three__lesson :deep(.summary-card),
.quest-three__lesson :deep(.page-card) {
  position: relative;
  z-index: 1;
  background: rgba(255, 255, 255, 0.62) !important;
  backdrop-filter: blur(14px) saturate(140%);
  -webkit-backdrop-filter: blur(14px) saturate(140%);
  border: 1px solid rgba(255, 255, 255, 0.55) !important;
}
@media (max-width: 640px) {
  .quest-scene-bg--q3 .quest-scene-bg__img {
    height: clamp(80px, 23vw, 145px);
    opacity: 0.60;
  }
}
PHASE 3 — Verification Checklist
After applying all changes, open each quest in the browser and confirm:

Check	Quest 1	Quest 2	Quest 3	Quest 4	Quest 5	Quest 6
Check	Quest 1	Quest 2	Quest 3	Quest 4	Quest 5	Quest 6
Story panel has warm colored background (not white)	✓	✓	✓	✓	✓	✓
Left character illustration visible and large (≥180px)	✓	✓	✓	—	—	✓
Right character illustration visible and large	✓	✓	✓	✓	✓	✓
Clouds visible at panel bottom	✓	✓	✓	✓	✓	✓
SummaryCard appears frosted/glassy (bg shows through)	✓	✓	✓	✓	✓	✓
Data panel has scene element at right	✓	✓	—	✓	✓	✓
Task panel has subtle illustration	✓	✓	—	✓	✓	✓
Quiz question fields have quest-colored borders	✓	✓	—	✓	✓	✓
Selected radio option gets accent-tinted background	✓	✓	—	✓	✓	✓
Hero section (top banner) is UNCHANGED	✓	✓	✓	✓	✓	✓
At 375px mobile: illustrations visible but not overlapping text	✓	✓	✓	✓	✓	✓
At 768px tablet: proportions balanced	✓	✓	✓	✓	✓	✓
If any check fails: Increase/decrease clamp() values on .quest-scene-bg__img height. If SummaryCard glass doesn't show background — open SummaryCard.vue, find the actual root element class from Phase 0, and replace .summary-card in the :deep() selectors with that exact class. Do not stop iterating until all checks pass.