<script setup>
import { computed } from 'vue'
import FloatingParticles from '@/components/intro/FloatingParticles.vue'
import GuardianCard from '@/components/intro/GuardianCard.vue'
import NarrationBubble from '@/components/intro/NarrationBubble.vue'
import { getGuardiansByIds } from '@/data/guardians'

defineEmits(['start'])

const props = defineProps({
  slide: {
    type: Object,
    required: true
  },
  isStarting: {
    type: Boolean,
    default: false
  }
})

const guardians = computed(() => getGuardiansByIds(props.slide.guardianIds || []))

function getBubbleDelay(index, start = 0.18, step = 0.16) {
  return start + index * step
}

function getGuardianDelay(index, start = 0.68, step = 0.16) {
  return start + index * step
}
</script>

<template>
  <article class="intro-slide" :class="`intro-slide--${slide.variant}`">
    <FloatingParticles :count="slide.variant === 'opening' ? 20 : 14" />

    <div class="intro-slide__orb intro-slide__orb--one float-slow"></div>
    <div class="intro-slide__orb intro-slide__orb--two float-slow" style="--delay: -2.3s"></div>
    <div class="intro-slide__spark intro-slide__spark--one sparkle-twinkle"></div>
    <div class="intro-slide__spark intro-slide__spark--two sparkle-twinkle" style="--delay: 1.1s"></div>

    <div v-if="slide.variant === 'opening'" class="intro-slide__content intro-slide__content--opening">
      <div class="intro-slide__hero-block">
        <span class="eyebrow animate-scale-in" style="--delay: 0.08s">{{ slide.eyebrow }}</span>

        <div class="stack-md">
          <h1 class="heading-xl intro-slide__title">
            <span
              v-for="(line, index) in slide.titleLines"
              :key="line"
              class="intro-slide__title-line animate-fade-up"
              :style="{ '--delay': `${0.18 + index * 0.12}s` }"
            >
              {{ line }}
            </span>
          </h1>

          <p class="intro-slide__subtitle animate-fade-up" style="--delay: 0.44s">
            {{ slide.subtitle }}
          </p>
        </div>

        <div class="intro-slide__authors">
          <p class="intro-slide__byline animate-fade" style="--delay: 0.56s">{{ slide.byline }}</p>
          <div class="intro-slide__author-list">
            <span
              v-for="(author, index) in slide.authors"
              :key="author"
              class="intro-slide__author animate-fade-up"
              :style="{ '--delay': `${0.66 + index * 0.12}s` }"
            >
              {{ author }}
            </span>
          </div>
        </div>
      </div>

      <div class="intro-slide__bubble-stack intro-slide__bubble-stack--center">
        <NarrationBubble
          v-for="(bubble, index) in slide.bubbles"
          :key="`${bubble.speaker}-${index}`"
          :speaker="bubble.speaker"
          :text="bubble.text"
          :variant="bubble.variant"
          :emphasis="bubble.emphasis"
          :typewriter="bubble.typewriter"
          :delay="getBubbleDelay(index, 0.92)"
        />
      </div>
    </div>

    <div v-else-if="slide.variant === 'dialogue'" class="intro-slide__content intro-slide__content--dialogue">
      <div class="intro-slide__content-head stack-sm">
        <span class="eyebrow animate-scale-in" style="--delay: 0.08s">{{ slide.eyebrow }}</span>
        <h2 class="heading-lg intro-slide__title">
          <span
            v-for="(line, index) in slide.titleLines"
            :key="line"
            class="intro-slide__title-line animate-fade-up"
            :style="{ '--delay': `${0.22 + index * 0.1}s` }"
          >
            {{ line }}
          </span>
        </h2>
      </div>

      <div class="intro-slide__dialogue-layout">
        <section class="intro-slide__bubble-stack">
          <NarrationBubble
            v-for="(bubble, index) in slide.bubbles"
            :key="`${bubble.speaker}-${index}`"
            :speaker="bubble.speaker"
            :text="bubble.text"
            :variant="bubble.variant"
            :emphasis="bubble.emphasis"
            :typewriter="bubble.typewriter"
            :delay="getBubbleDelay(index)"
          />

          <div class="intro-slide__story-cards">
            <article
              v-for="(card, index) in slide.storyCards"
              :key="card.title"
              class="intro-slide__story-card animate-fade-up"
              :style="{ '--delay': `${0.54 + index * 0.14}s` }"
            >
              <span>{{ card.title }}</span>
              <p>{{ card.text }}</p>
            </article>
          </div>
        </section>

        <section class="intro-slide__royal-panel animate-scale-in" style="--delay: 0.86s">
          <div class="intro-slide__royal-frame">
            <NarrationBubble
              :speaker="slide.royalBubble.speaker"
              :text="slide.royalBubble.text"
              :variant="slide.royalBubble.variant"
              :align="slide.royalBubble.align"
              :emphasis="slide.royalBubble.emphasis"
              :typewriter="slide.royalBubble.typewriter"
              :delay="1.02"
            />
          </div>
        </section>
      </div>
    </div>

    <div v-else-if="slide.variant === 'guardians'" class="intro-slide__content intro-slide__content--guardians">
      <div class="intro-slide__content-head stack-sm">
        <span class="eyebrow animate-scale-in" style="--delay: 0.08s">{{ slide.eyebrow }}</span>
        <h2 class="heading-lg intro-slide__title">
          <span
            v-for="(line, index) in slide.titleLines"
            :key="line"
            class="intro-slide__title-line animate-fade-up"
            :style="{ '--delay': `${0.22 + index * 0.1}s` }"
          >
            {{ line }}
          </span>
        </h2>
      </div>

      <div class="intro-slide__guardian-layout">
        <section class="intro-slide__bubble-stack">
          <NarrationBubble
            v-for="(bubble, index) in slide.bubbles"
            :key="`${bubble.speaker}-${index}`"
            :speaker="bubble.speaker"
            :text="bubble.text"
            :variant="bubble.variant"
            :emphasis="bubble.emphasis"
            :typewriter="bubble.typewriter"
            :delay="getBubbleDelay(index)"
          />
        </section>

        <section class="intro-slide__guardian-grid">
          <GuardianCard
            v-for="(guardian, index) in guardians"
            :key="guardian.id"
            :guardian="guardian"
            :delay="getGuardianDelay(index)"
          />
        </section>
      </div>
    </div>

    <div v-else-if="slide.variant === 'standards'" class="intro-slide__content intro-slide__content--standards">
      <div class="intro-slide__content-head stack-sm">
        <span class="eyebrow animate-scale-in" style="--delay: 0.08s">{{ slide.eyebrow }}</span>
        <h2 class="heading-lg intro-slide__title">
          <span
            v-for="(line, index) in slide.titleLines"
            :key="line"
            class="intro-slide__title-line animate-fade-up"
            :style="{ '--delay': `${0.22 + index * 0.1}s` }"
          >
            {{ line }}
          </span>
        </h2>
      </div>

      <div class="intro-slide__bubble-stack">
        <NarrationBubble
          v-for="(bubble, index) in slide.bubbles"
          :key="`${bubble.speaker}-${index}`"
          :speaker="bubble.speaker"
          :text="bubble.text"
          :variant="bubble.variant"
          :delay="getBubbleDelay(index)"
        />
      </div>

      <div class="intro-slide__standard-grid">
        <article
          v-for="(section, index) in slide.sections"
          :key="section.label"
          class="intro-slide__standard-card animate-fade-up"
          :style="{ '--delay': `${0.48 + index * 0.14}s` }"
        >
          <span class="intro-slide__standard-label">{{ section.label }}</span>
          <p>{{ section.text }}</p>
        </article>
      </div>
    </div>

    <div v-else-if="slide.variant === 'objectives'" class="intro-slide__content intro-slide__content--objectives">
      <div class="intro-slide__content-head stack-sm">
        <span class="eyebrow animate-scale-in" style="--delay: 0.08s">{{ slide.eyebrow }}</span>
        <h2 class="heading-lg intro-slide__title">
          <span
            v-for="(line, index) in slide.titleLines"
            :key="line"
            class="intro-slide__title-line animate-fade-up"
            :style="{ '--delay': `${0.22 + index * 0.1}s` }"
          >
            {{ line }}
          </span>
        </h2>
      </div>

      <div class="intro-slide__bubble-stack">
        <NarrationBubble
          v-for="(bubble, index) in slide.bubbles"
          :key="`${bubble.speaker}-${index}`"
          :speaker="bubble.speaker"
          :text="bubble.text"
          :variant="bubble.variant"
          :delay="getBubbleDelay(index)"
        />
      </div>

      <div class="intro-slide__objective-grid">
        <article
          v-for="(objective, index) in slide.objectives"
          :key="objective.title"
          class="intro-slide__objective-card animate-fade-up"
          :style="{ '--delay': `${0.5 + index * 0.14}s` }"
        >
          <span class="intro-slide__objective-icon">{{ objective.icon }}</span>

          <div class="stack-sm">
            <header>
              <p class="intro-slide__objective-label">{{ objective.title }}</p>
            </header>
            <p>{{ objective.text }}</p>
          </div>
        </article>
      </div>
    </div>

    <div v-else class="intro-slide__content intro-slide__content--cta">
      <div class="intro-slide__cta-shell">
        <span class="eyebrow animate-scale-in" style="--delay: 0.08s">{{ slide.eyebrow }}</span>

        <h2 class="heading-lg intro-slide__title">
          <span
            v-for="(line, index) in slide.titleLines"
            :key="line"
            class="intro-slide__title-line animate-fade-up"
            :style="{ '--delay': `${0.22 + index * 0.12}s` }"
          >
            {{ line }}
          </span>
        </h2>

        <div class="intro-slide__bubble-stack intro-slide__bubble-stack--center">
          <NarrationBubble
            v-for="(bubble, index) in slide.bubbles"
            :key="`${bubble.speaker}-${index}`"
            :speaker="bubble.speaker"
            :text="bubble.text"
            :variant="bubble.variant"
            :emphasis="bubble.emphasis"
            :typewriter="bubble.typewriter"
            :delay="getBubbleDelay(index, 0.42)"
          />
        </div>

        <div class="intro-slide__guardian-grid intro-slide__guardian-grid--compact">
          <GuardianCard
            v-for="(guardian, index) in guardians"
            :key="guardian.id"
            :guardian="guardian"
            :delay="getGuardianDelay(index, 0.78)"
            :show-mantra="false"
          />
        </div>

        <button
          class="button button-primary intro-slide__start glow-pulse animate-scale-in"
          type="button"
          :disabled="isStarting"
          style="--delay: 1.18s"
          @click="$emit('start')"
        >
          {{ isStarting ? 'Opening Quest...' : slide.buttonLabel }}
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.intro-slide {
  position: relative;
  overflow: hidden;
  min-height: clamp(520px, 72vh, 780px);
  padding: clamp(1.1rem, 4vw, 2rem);
  border: 1px solid rgba(135, 76, 98, 0.12);
  border-radius: calc(var(--radius-xl) + 6px);
  box-shadow: var(--shadow-soft);
}

.intro-slide--opening {
  background:
    linear-gradient(160deg, rgba(135, 76, 98, 0.96), rgba(107, 61, 79, 0.95)),
    radial-gradient(circle at top left, rgba(242, 211, 136, 0.22), transparent 35%);
  color: #fff8fb;
}

.intro-slide--dialogue {
  background:
    linear-gradient(180deg, rgba(255, 249, 240, 0.97), rgba(247, 251, 250, 0.94)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 30%),
    linear-gradient(135deg, rgba(135, 76, 98, 0.06), rgba(167, 210, 203, 0.16));
}

.intro-slide--guardians {
  background:
    linear-gradient(180deg, rgba(248, 252, 251, 0.97), rgba(255, 250, 242, 0.94)),
    radial-gradient(circle at top left, rgba(167, 210, 203, 0.18), transparent 34%);
}

.intro-slide--standards,
.intro-slide--objectives {
  background:
    linear-gradient(180deg, rgba(255, 250, 242, 0.97), rgba(247, 251, 250, 0.95)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.16), transparent 34%);
}

.intro-slide--cta {
  background:
    linear-gradient(180deg, rgba(135, 76, 98, 0.95), rgba(124, 70, 89, 0.93)),
    radial-gradient(circle at center, rgba(242, 211, 136, 0.18), transparent 42%);
  color: #fff8fb;
}

.intro-slide__content {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 1.5rem;
  min-height: 100%;
}

.intro-slide__content--opening {
  align-content: center;
  text-align: center;
}

.intro-slide__content--cta {
  align-content: center;
  justify-items: center;
}

.intro-slide__hero-block,
.intro-slide__content-head,
.intro-slide__cta-shell {
  display: grid;
  gap: 1rem;
}

.intro-slide__hero-block {
  justify-items: center;
}

.intro-slide__cta-shell {
  width: min(100%, 980px);
  justify-items: center;
  text-align: center;
}

.intro-slide__title {
  display: grid;
  gap: 0.2rem;
  margin: 0;
}

.intro-slide__title-line {
  display: block;
}

.intro-slide__subtitle {
  margin: 0;
  max-width: 34ch;
  font-size: clamp(1.02rem, 2.5vw, 1.35rem);
  line-height: 1.6;
  color: rgba(255, 248, 251, 0.86);
}

.intro-slide__authors {
  display: grid;
  gap: 0.75rem;
  justify-items: center;
}

.intro-slide__byline {
  margin: 0;
  letter-spacing: 0.08em;
  text-transform: lowercase;
  color: rgba(255, 248, 251, 0.78);
  font-weight: 800;
}

.intro-slide__author-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.7rem;
}

.intro-slide__author {
  padding: 0.75rem 1rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.12);
  font-weight: 800;
}

.intro-slide__dialogue-layout,
.intro-slide__guardian-layout {
  display: grid;
  gap: 1.25rem;
}

.intro-slide__dialogue-layout {
  grid-template-columns: minmax(0, 1fr) minmax(300px, 0.8fr);
}

.intro-slide__guardian-layout {
  grid-template-columns: minmax(0, 0.78fr) minmax(0, 1.22fr);
  align-items: start;
}

.intro-slide__bubble-stack {
  display: grid;
  gap: 0.95rem;
}

.intro-slide__bubble-stack--center {
  width: min(100%, 760px);
  justify-self: center;
}

.intro-slide__story-cards,
.intro-slide__guardian-grid,
.intro-slide__standard-grid,
.intro-slide__objective-grid {
  display: grid;
  gap: 1rem;
}

.intro-slide__story-cards {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.intro-slide__story-card,
.intro-slide__standard-card,
.intro-slide__objective-card,
.intro-slide__royal-frame {
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  border: 1px solid rgba(135, 76, 98, 0.1);
  box-shadow: 0 16px 28px rgba(94, 77, 83, 0.08);
}

.intro-slide__story-card {
  padding: 1rem;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.88), rgba(247, 251, 250, 0.94)),
    radial-gradient(circle at top right, rgba(167, 210, 203, 0.18), transparent 38%);
}

.intro-slide__story-card span,
.intro-slide__standard-label,
.intro-slide__objective-label {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  color: var(--color-primary);
  font-size: 0.82rem;
  font-weight: 900;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.intro-slide__story-card p,
.intro-slide__standard-card p,
.intro-slide__objective-card p {
  margin: 0.5rem 0 0;
  line-height: 1.68;
}

.intro-slide__royal-panel {
  display: grid;
  align-content: center;
}

.intro-slide__royal-frame {
  padding: 1.15rem;
  background:
    linear-gradient(180deg, rgba(255, 247, 232, 0.88), rgba(242, 211, 136, 0.18)),
    radial-gradient(circle at top left, rgba(242, 211, 136, 0.2), transparent 45%);
}

.intro-slide__guardian-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.intro-slide__guardian-grid--compact {
  width: 100%;
}

.intro-slide__standard-grid,
.intro-slide__objective-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.intro-slide__standard-card,
.intro-slide__objective-card {
  padding: 1.3rem;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.9), rgba(247, 251, 250, 0.95)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.15), transparent 42%);
}

.intro-slide__objective-card {
  display: grid;
  gap: 1rem;
  align-content: start;
}

.intro-slide__objective-icon {
  display: inline-grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border-radius: 18px;
  background: linear-gradient(180deg, rgba(242, 211, 136, 0.95), rgba(255, 255, 255, 0.96));
  color: var(--color-primary);
  font-family: var(--font-heading);
  font-size: 1.2rem;
  font-weight: 900;
  box-shadow: 0 12px 20px rgba(135, 76, 98, 0.12);
}

.intro-slide__start {
  min-width: 240px;
  background: linear-gradient(180deg, var(--color-accent), #e0bf62);
  color: #4d3812;
  box-shadow: 0 20px 34px rgba(242, 211, 136, 0.2);
}

.intro-slide__start:hover {
  box-shadow: 0 24px 38px rgba(242, 211, 136, 0.24);
}

.intro-slide__orb,
.intro-slide__spark {
  position: absolute;
  pointer-events: none;
}

.intro-slide__orb {
  width: 190px;
  height: 190px;
  border-radius: 50%;
  opacity: 0.56;
  filter: blur(4px);
}

.intro-slide__orb--one {
  top: -38px;
  right: -28px;
  background: rgba(242, 211, 136, 0.28);
}

.intro-slide__orb--two {
  bottom: -52px;
  left: -34px;
  background: rgba(167, 210, 203, 0.26);
}

.intro-slide__spark {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.75);
  box-shadow: 0 0 16px rgba(255, 255, 255, 0.82);
}

.intro-slide__spark--one {
  top: 18%;
  left: 11%;
}

.intro-slide__spark--two {
  right: 13%;
  bottom: 18%;
}

@media (max-width: 1100px) {
  .intro-slide__dialogue-layout,
  .intro-slide__guardian-layout,
  .intro-slide__story-cards,
  .intro-slide__guardian-grid,
  .intro-slide__standard-grid,
  .intro-slide__objective-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .intro-slide {
    min-height: 0;
    padding: 1rem;
  }

  .intro-slide__author-list {
    flex-direction: column;
    width: min(100%, 320px);
  }

  .intro-slide__author {
    text-align: center;
  }
}
</style>
