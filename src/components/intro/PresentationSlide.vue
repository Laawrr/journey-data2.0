<script setup>
import { computed } from 'vue'
import FloatingParticles from '@/components/intro/FloatingParticles.vue'
import NarrationBubble from '@/components/intro/NarrationBubble.vue'
import { getGuardiansByIds } from '@/data/guardians'

defineEmits(['start'])

const props = defineProps({
  slide: {
    type: Object,
    required: true
  },
  activeNarrationId: {
    type: String,
    default: ''
  },
  isStarting: {
    type: Boolean,
    default: false
  }
})

const guardians = computed(() => getGuardiansByIds(props.slide.guardianIds || []))
const hasBackgroundArtwork = computed(() => Boolean(props.slide.backgroundImage))
const sceneArtwork = computed(() => props.slide.sceneArtwork || [])
const slideStyle = computed(() => {
  if (!props.slide.backgroundImage) {
    return {}
  }

  return {
    backgroundImage: `linear-gradient(180deg, rgba(252, 255, 254, 0.16), rgba(247, 251, 250, 0.24)), url(${props.slide.backgroundImage})`,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat'
  }
})

function revealStyle(index, start = 0.14, step = 0.12) {
  return {
    '--delay': `${start + index * step}s`
  }
}

function isNarrationActive(blockId) {
  return props.activeNarrationId === blockId
}
</script>

<template>
  <article
    class="presentation-slide"
    :class="[`presentation-slide--${slide.variant}`, { 'presentation-slide--artwork': hasBackgroundArtwork }]"
    :style="slideStyle"
  >
    <div
      v-if="slide.variant === 'standards'"
      class="presentation-slide__corner-clouds"
      aria-hidden="true"
    >
      <img
        src="/story-assets/clouds.png"
        alt=""
        class="presentation-slide__corner-cloud presentation-slide__corner-cloud--tl"
      />
      <img
        src="/story-assets/clouds.png"
        alt=""
        class="presentation-slide__corner-cloud presentation-slide__corner-cloud--tr"
      />
      <img
        src="/story-assets/clouds.png"
        alt=""
        class="presentation-slide__corner-cloud presentation-slide__corner-cloud--bl"
      />
      <img
        src="/story-assets/clouds.png"
        alt=""
        class="presentation-slide__corner-cloud presentation-slide__corner-cloud--br"
      />
    </div>
    <FloatingParticles :count="slide.variant === 'title' ? 24 : 18" />
    <div class="presentation-slide__glow presentation-slide__glow--one float-slow"></div>
    <div class="presentation-slide__glow presentation-slide__glow--two float-slow" style="--delay: -2.4s"></div>
    <div v-if="sceneArtwork.length" class="presentation-slide__scene-art" aria-hidden="true">
      <img
        v-for="item in sceneArtwork"
        :key="`${slide.id}-${item.src}-${item.className}`"
        class="presentation-slide__scene-image"
        :class="item.className"
        :src="item.src"
        :alt="item.alt || ''"
      />
    </div>

    <div
      class="presentation-slide__frame"
      :class="{
        'presentation-slide__frame--title': slide.variant === 'title',
        'presentation-slide__frame--cta': slide.variant === 'cta'
      }"
    >
      <div
        v-if="slide.variant === 'title'"
        class="presentation-slide__stack presentation-slide__stack--center"
        :class="{ 'presentation-slide__stack--artwork': hasBackgroundArtwork }"
      >
        <span class="eyebrow animate-scale-in" style="--delay: 0.08s">{{ slide.eyebrow }}</span>
        <h1
          class="heading-xl presentation-slide__title"
          data-narration-id="title"
          :class="{ 'presentation-slide__narration-focus': isNarrationActive('title') }"
        >
          <span class="animate-fade-up" style="--delay: 0.18s">{{ slide.title }}</span>
        </h1>
        <p
          class="presentation-slide__subtitle animate-fade-up"
          data-narration-id="subtitle"
          :class="{ 'presentation-slide__narration-focus': isNarrationActive('subtitle') }"
          style="--delay: 0.36s"
        >
          {{ slide.subtitle }}
        </p>
        <div class="presentation-slide__credits">
          <p v-if="slide.byline" class="presentation-slide__byline animate-fade" style="--delay: 0.5s">
            {{ slide.byline }}
          </p>
          <div class="presentation-slide__authors">
            <span
              v-for="(author, index) in slide.authors"
              :key="author"
              class="presentation-slide__author animate-fade-up"
              :data-narration-id="`author-${index}`"
              :class="{ 'presentation-slide__narration-focus': isNarrationActive(`author-${index}`) }"
              :style="revealStyle(index, 0.62, 0.1)"
            >
              {{ author }}
            </span>
          </div>
        </div>
      </div>

      <div v-else-if="slide.variant === 'story'" class="presentation-slide__stack presentation-slide__stack--story">
        <span class="eyebrow animate-scale-in" style="--delay: 0.08s">{{ slide.eyebrow }}</span>
        <h2
          class="heading-lg presentation-slide__title presentation-slide__title--story"
          data-narration-id="title"
          :class="{ 'presentation-slide__narration-focus': isNarrationActive('title') }"
        >
          <span class="animate-fade-up" style="--delay: 0.18s">{{ slide.title }}</span>
        </h2>

        <div class="presentation-slide__dialogue">
          <NarrationBubble
            v-for="(bubble, index) in slide.dialogue"
            :key="`${bubble.speaker}-${index}`"
            :data-narration-id="`dialogue-${index}`"
            :class="{ 'presentation-slide__narration-focus': isNarrationActive(`dialogue-${index}`) }"
            :speaker="bubble.speaker"
            :text="bubble.text"
            :variant="bubble.variant"
            :emphasis="bubble.emphasis"
            :typewriter="bubble.typewriter"
            :delay="0.28 + index * 0.14"
            :show-avatar="false"
          />
        </div>

        <blockquote
          class="presentation-slide__quote animate-scale-in"
          data-narration-id="quote"
          :class="{ 'presentation-slide__narration-focus': isNarrationActive('quote') }"
          style="--delay: 0.9s"
        >
          <span class="presentation-slide__quote-speaker">{{ slide.quote.speaker }}</span>
          <p>{{ slide.quote.text }}</p>
        </blockquote>

        <div class="presentation-slide__closing">
          <p
            v-for="(line, index) in slide.closingLines"
            :key="line"
            class="presentation-slide__closing-line animate-fade-up"
            :data-narration-id="`closing-${index}`"
            :class="{ 'presentation-slide__narration-focus': isNarrationActive(`closing-${index}`) }"
            :style="revealStyle(index, 1.02, 0.12)"
          >
            {{ line }}
          </p>
        </div>

        <div class="presentation-slide__guardian-row">
          <article
            v-for="(guardian, index) in guardians"
            :key="guardian.id"
            class="presentation-slide__guardian-badge animate-fade-up soft-bob"
            :style="revealStyle(index, 1.18, 0.12)"
          >
            <img
              v-if="guardian.image"
              class="presentation-slide__guardian-portrait"
              :src="guardian.image"
              :alt="guardian.title"
            />
            <span class="presentation-slide__guardian-emblem">{{ guardian.emblem }}</span>
            <strong>{{ guardian.title }}</strong>
            <p>{{ guardian.description }}</p>
          </article>
        </div>
      </div>

      <div
        v-else-if="slide.variant === 'standards'"
        class="presentation-slide__stack presentation-slide__stack--narrow"
      >
        <span class="eyebrow animate-scale-in" style="--delay: 0.08s">{{ slide.eyebrow }}</span>
        <h2 class="heading-lg presentation-slide__title">
          <span
            class="animate-fade-up"
            data-narration-id="title"
            :class="{ 'presentation-slide__narration-focus': isNarrationActive('title') }"
            style="--delay: 0.18s"
            >{{ slide.title }}</span
          >
        </h2>

        <div class="presentation-slide__sections">
          <section
            v-for="(section, index) in slide.sections"
            :key="section.label"
            class="presentation-slide__section animate-fade-up"
            :data-narration-id="`section-${index}`"
            :class="{ 'presentation-slide__narration-focus': isNarrationActive(`section-${index}`) }"
            :style="revealStyle(index, 0.34, 0.16)"
          >
            <span class="presentation-slide__section-label">{{ section.label }}</span>
            <p>{{ section.text }}</p>
          </section>
        </div>
      </div>

      <div
        v-else-if="slide.variant === 'objectives'"
        class="presentation-slide__stack presentation-slide__stack--narrow"
      >
        <span class="eyebrow animate-scale-in" style="--delay: 0.08s">{{ slide.eyebrow }}</span>
        <h2
          class="heading-lg presentation-slide__title"
          data-narration-id="title"
          :class="{ 'presentation-slide__narration-focus': isNarrationActive('title') }"
        >
          <span class="animate-fade-up" style="--delay: 0.18s">{{ slide.title }}</span>
        </h2>

        <div class="presentation-slide__objectives">
          <article
            v-for="(objective, index) in slide.objectives"
            :key="objective.title"
            class="presentation-slide__objective animate-fade-up"
            :data-narration-id="`objective-${index}`"
            :class="{ 'presentation-slide__narration-focus': isNarrationActive(`objective-${index}`) }"
            :style="revealStyle(index, 0.34, 0.18)"
          >
            <span class="presentation-slide__objective-tag">{{ objective.title }}</span>
            <p>{{ objective.text }}</p>
          </article>
        </div>
      </div>

      <div v-else class="presentation-slide__stack presentation-slide__stack--center presentation-slide__stack--cta">
        <span class="eyebrow animate-scale-in" style="--delay: 0.08s">{{ slide.eyebrow }}</span>
        <h2
          class="heading-lg presentation-slide__title"
          data-narration-id="title"
          :class="{ 'presentation-slide__narration-focus': isNarrationActive('title') }"
        >
          <span class="animate-fade-up" style="--delay: 0.18s">{{ slide.title }}</span>
        </h2>
        <p
          class="presentation-slide__subtitle animate-fade-up"
          data-narration-id="supporting-text"
          :class="{ 'presentation-slide__narration-focus': isNarrationActive('supporting-text') }"
          style="--delay: 0.34s"
        >
          {{ slide.supportingText }}
        </p>

        <div class="presentation-slide__guardian-row presentation-slide__guardian-row--compact">
          <article
            v-for="(guardian, index) in guardians"
            :key="guardian.id"
            class="presentation-slide__guardian-chip soft-bob"
          >
            <strong>{{ guardian.title }}</strong>
          </article>
        </div>

        <button
          class="button button-primary presentation-slide__start glow-pulse"
          type="button"
          :disabled="isStarting"
          @click="$emit('start')"
        >
          {{ isStarting ? 'Opening Quest...' : slide.buttonLabel }}
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.presentation-slide {
  position: relative;
  min-height: 100dvh;
  isolation: isolate;
  overflow-x: hidden;
  overflow-y: auto;
  display: grid;
  place-items: center;
  scroll-behavior: smooth;
  padding:
    max(1.4rem, calc(env(safe-area-inset-top) + 1.2rem))
    clamp(1.2rem, 4vw, 3rem)
    max(8rem, calc(env(safe-area-inset-bottom) + 7rem));
}

.presentation-slide--title {
  background:
    radial-gradient(circle at top left, rgba(242, 211, 136, 0.22), transparent 28%),
    radial-gradient(circle at bottom right, rgba(167, 210, 203, 0.16), transparent 32%),
    linear-gradient(160deg, rgba(135, 76, 98, 0.98), rgba(105, 59, 77, 0.96));
  color: #fff8fb;
}

.presentation-slide--title.presentation-slide--artwork {
  color: #4a3140;
}

.presentation-slide--story {
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 26%),
    radial-gradient(circle at bottom left, rgba(167, 210, 203, 0.16), transparent 32%),
    linear-gradient(180deg, rgba(246, 250, 249, 0.98), rgba(255, 249, 241, 0.95));
}

.presentation-slide--objectives {
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.16), transparent 28%),
    radial-gradient(circle at bottom left, rgba(167, 210, 203, 0.18), transparent 34%),
    linear-gradient(180deg, rgba(252, 250, 245, 0.98), rgba(247, 251, 250, 0.96));
}

.presentation-slide--standards {
  background: #6b2d4e;
  color: #fff8fb;
}

.presentation-slide__corner-clouds {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.presentation-slide__corner-cloud {
  position: absolute;
  width: min(34vw, 280px);
  height: auto;
  object-fit: contain;
  opacity: 0.32;
  filter: blur(1px) drop-shadow(0 10px 36px rgba(255, 248, 252, 0.1));
}

.presentation-slide__corner-cloud--tl {
  top: clamp(-3.25rem, -5vw, -1rem);
  left: clamp(-4rem, -8vw, -1.75rem);
  transform: rotate(-6deg);
}

.presentation-slide__corner-cloud--tr {
  top: clamp(-3.25rem, -5vw, -1rem);
  right: clamp(-4rem, -8vw, -1.75rem);
  transform: scaleX(-1) rotate(-6deg);
}

.presentation-slide__corner-cloud--bl {
  bottom: clamp(-3.5rem, -5.5vw, -1.25rem);
  left: clamp(-4.5rem, -9vw, -2rem);
  width: min(30vw, 250px);
  transform: rotate(4deg);
}

.presentation-slide__corner-cloud--br {
  bottom: clamp(-3.5rem, -5.5vw, -1.25rem);
  right: clamp(-4.5rem, -9vw, -2rem);
  width: min(30vw, 250px);
  transform: scaleX(-1) rotate(4deg);
}

.presentation-slide--cta {
  background:
    radial-gradient(circle at center, rgba(242, 211, 136, 0.22), transparent 36%),
    radial-gradient(circle at bottom left, rgba(167, 210, 203, 0.14), transparent 34%),
    linear-gradient(160deg, rgba(135, 76, 98, 0.98), rgba(113, 63, 82, 0.96));
  color: #fff8fb;
}

.presentation-slide__glow {
  position: absolute;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  filter: blur(20px);
  opacity: 0.42;
  pointer-events: none;
}

.presentation-slide__glow--one {
  top: -8%;
  left: -6%;
  background: rgba(242, 211, 136, 0.34);
}

.presentation-slide__glow--two {
  right: -10%;
  bottom: 4%;
  background: rgba(167, 210, 203, 0.32);
}

.presentation-slide__scene-art {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.presentation-slide__scene-image {
  position: absolute;
  display: block;
  height: auto;
  max-width: none;
  opacity: 0.96;
  filter: drop-shadow(0 18px 34px rgba(44, 32, 37, 0.14));
}

.presentation-slide__scene-image--clouds {
  top: 5%;
  left: 50%;
  width: min(84vw, 780px);
  transform: translateX(-50%);
  opacity: 0.72;
}

.presentation-slide__scene-image--castle {
  bottom: 8%;
  left: 50%;
  width: min(38vw, 320px);
  transform: translateX(-50%);
  opacity: 0.22;
}

.presentation-slide__scene-image--king {
  bottom: 0;
  left: 7%;
  width: min(24vw, 240px);
}

.presentation-slide__scene-image--knight {
  bottom: 0;
  right: 6%;
  width: min(28vw, 260px);
}

.presentation-slide__scene-image--guardian-left {
  bottom: -2%;
  left: 20%;
  width: min(14vw, 170px);
}

.presentation-slide__scene-image--guardian-center {
  bottom: 1%;
  right: 19%;
  width: min(13vw, 160px);
}

.presentation-slide__scene-image--guardian-right {
  bottom: -1%;
  right: 3%;
  width: min(13vw, 150px);
}

.presentation-slide__scene-image--cta-clouds {
  top: 10%;
  opacity: 0.5;
}

.presentation-slide__scene-image--cta-castle {
  bottom: 12%;
  width: min(30vw, 260px);
  opacity: 0.18;
}

.presentation-slide__scene-image--ring {
  top: 15%;
  right: 11%;
  width: min(12vw, 120px);
  opacity: 0.88;
}

.presentation-slide__frame {
  position: relative;
  z-index: 1;
  width: min(980px, 100%);
  max-width: 100%;
}

.presentation-slide--standards .presentation-slide__frame {
  width: min(1040px, 100%);
}

.presentation-slide__frame--title,
.presentation-slide__frame--cta {
  display: grid;
  place-items: center;
}

.presentation-slide__stack {
  display: grid;
  gap: 1.25rem;
}

.presentation-slide__stack--center {
  justify-items: center;
  text-align: center;
}

.presentation-slide__stack--artwork {
  position: relative;
  overflow: hidden;
  width: min(860px, 100%);
  min-height: min(72dvh, 760px);
  align-content: center;
  justify-items: center;
  gap: clamp(1rem, 2vw, 1.4rem);
  padding: clamp(1.6rem, 4vw, 3.1rem);
}

.presentation-slide__stack--artwork::before,
.presentation-slide__stack--artwork::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.presentation-slide__stack--artwork::before {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.06), transparent 22%),
    radial-gradient(circle at top center, rgba(255, 255, 255, 0.04), transparent 36%);
}

.presentation-slide__stack--artwork::after {
  inset: 1px;
  border-radius: inherit;
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.presentation-slide__stack--story {
  justify-items: center;
  text-align: center;
}

.presentation-slide__stack--cta {
  width: min(700px, 100%);
  justify-items: center;
  padding: clamp(1.4rem, 3vw, 2rem);
  border-radius: 32px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background:
    linear-gradient(180deg, rgba(255, 249, 239, 0.28), rgba(255, 255, 255, 0.14)),
    rgba(255, 255, 255, 0.08);
  box-shadow: 0 20px 34px rgba(28, 16, 20, 0.14);
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.presentation-slide__stack--narrow {
  width: min(900px, 100%);
  margin: 0 auto;
  justify-items: center;
  text-align: center;
}

.presentation-slide--standards .presentation-slide__stack--narrow {
  position: relative;
  gap: clamp(1.2rem, 2.6vw, 1.55rem);
  padding: clamp(0.5rem, 1.5vw, 1rem) 0 clamp(0.35rem, 1vw, 0.75rem);
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

.presentation-slide--standards .eyebrow {
  background: rgba(255, 252, 248, 0.16);
  border: 1px solid rgba(255, 248, 252, 0.28);
  color: #f8e9c8;
  box-shadow: 0 6px 28px rgba(24, 8, 16, 0.22);
}

.presentation-slide--standards .presentation-slide__title {
  color: #fff8fb;
  text-shadow: 0 2px 32px rgba(12, 4, 10, 0.45);
}

.presentation-slide__title {
  margin: 0;
  max-width: 16ch;
  text-wrap: balance;
}

.presentation-slide__title--story {
  max-width: 18ch;
}

.presentation-slide__subtitle {
  margin: 0;
  max-width: 38ch;
  font-size: clamp(1.02rem, 2.1vw, 1.35rem);
  line-height: 1.7;
  color: inherit;
  opacity: 0.92;
}

.presentation-slide--title.presentation-slide--artwork .presentation-slide__title,
.presentation-slide--title.presentation-slide--artwork .presentation-slide__subtitle,
.presentation-slide--title.presentation-slide--artwork .presentation-slide__byline,
.presentation-slide--title.presentation-slide--artwork .presentation-slide__author {
  color: #4a3140;
}

.presentation-slide--title.presentation-slide--artwork .presentation-slide__title {
  max-width: 12ch;
  text-wrap: balance;
}

.presentation-slide--title.presentation-slide--artwork .presentation-slide__subtitle {
  max-width: 34ch;
  color: rgba(74, 49, 64, 0.92);
}

.presentation-slide__credits {
  display: grid;
  gap: 0.75rem;
  width: min(100%, 38rem);
  justify-items: center;
}

.presentation-slide__byline {
  margin: 0;
  font-size: 0.92rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: lowercase;
  opacity: 0.78;
}

.presentation-slide__authors {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  width: 100%;
}

.presentation-slide__author {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: min(100%, 12rem);
  max-width: 100%;
  padding: 0.8rem 1.05rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.14);
  font-weight: 800;
}

.presentation-slide--title.presentation-slide--artwork .presentation-slide__author {
  background: rgba(255, 255, 255, 0.26);
  border-color: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(10px) saturate(125%);
  -webkit-backdrop-filter: blur(10px) saturate(125%);
}

.presentation-slide--standards .presentation-slide__title .presentation-slide__narration-focus {
  box-shadow: 0 0 0 3px rgba(242, 211, 136, 0.42);
  background-color: rgba(255, 255, 255, 0.16);
  border-radius: 0.35em;
}

.presentation-slide__narration-focus {
  position: relative;
  z-index: 1;
}

.presentation-slide__title.presentation-slide__narration-focus,
.presentation-slide__subtitle.presentation-slide__narration-focus,
.presentation-slide__closing-line.presentation-slide__narration-focus,
.presentation-slide__author.presentation-slide__narration-focus,
.presentation-slide__section.presentation-slide__narration-focus,
.presentation-slide__objective.presentation-slide__narration-focus,
.presentation-slide__quote.presentation-slide__narration-focus {
  box-shadow: 0 0 0 3px rgba(242, 211, 136, 0.42);
  background-color: rgba(255, 255, 255, 0.18);
}

.presentation-slide__dialogue {
  display: grid;
  gap: 0.8rem;
  width: min(760px, 100%);
}

.presentation-slide__quote {
  width: min(760px, 100%);
  margin: 0;
  padding: 1.35rem 1.45rem;
  border-radius: 28px;
  background:
    linear-gradient(180deg, rgba(135, 76, 98, 0.96), rgba(105, 59, 77, 0.94)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 42%);
  color: #fff8fb;
  box-shadow: 0 22px 38px rgba(44, 32, 37, 0.16);
}

.presentation-slide__quote-speaker {
  display: inline-flex;
  margin-bottom: 0.45rem;
  color: rgba(242, 211, 136, 0.94);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.presentation-slide__quote p {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(1.25rem, 2.7vw, 1.9rem);
  line-height: 1.3;
}

.presentation-slide__closing {
  display: grid;
  gap: 0.6rem;
}

.presentation-slide__closing-line {
  margin: 0;
  font-size: clamp(1rem, 2vw, 1.2rem);
  font-weight: 800;
  color: var(--color-primary);
}

.presentation-slide__guardian-row {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 0.85rem;
}

.presentation-slide__guardian-row--compact {
  width: min(760px, 100%);
}

.presentation-slide__guardian-chip {
  display: grid;
  gap: 0.22rem;
  justify-items: center;
  padding: 1rem 0.9rem;
  border-radius: 999px;
  border: 1px solid rgba(135, 76, 98, 0.16);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.88), rgba(247, 251, 250, 0.78)),
    rgba(255, 255, 255, 0.1);
  box-shadow: 0 16px 28px rgba(44, 32, 37, 0.08);
  text-align: center;
}

.presentation-slide__guardian-chip strong {
  color: var(--color-primary);
  font-size: 0.96rem;
}

.presentation-slide__guardian-chip span {
  color: var(--color-text-soft);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.presentation-slide__guardian-badge {
  display: grid;
  gap: 0.45rem;
  justify-items: center;
  padding: 1rem 0.9rem;
  border-radius: 24px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.82), rgba(247, 251, 250, 0.74)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.15), transparent 38%);
  box-shadow: 0 16px 28px rgba(44, 32, 37, 0.08);
  text-align: center;
}

.presentation-slide__guardian-portrait {
  width: 88px;
  height: 88px;
  object-fit: contain;
}

.presentation-slide__guardian-emblem {
  display: inline-grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 18px;
  background: linear-gradient(180deg, var(--color-primary), #6d3d52);
  color: #fff;
  font-family: var(--font-heading);
  font-size: 1rem;
  font-weight: 900;
  box-shadow: 0 14px 24px rgba(44, 32, 37, 0.14);
}

.presentation-slide__guardian-badge strong {
  color: var(--color-primary);
  font-size: 1rem;
}

.presentation-slide__guardian-badge p {
  margin: 0;
  color: var(--color-text-soft);
  font-size: 0.92rem;
  line-height: 1.55;
}

.presentation-slide__dialogue :deep(.narration-bubble) {
  grid-template-columns: 1fr;
}

.presentation-slide__dialogue :deep(.narration-bubble__body::after) {
  display: none;
}

.presentation-slide__dialogue :deep(.narration-bubble__body) {
  text-align: left;
}

.presentation-slide__dialogue :deep(.narration-bubble.presentation-slide__narration-focus .narration-bubble__body) {
  border-color: rgba(242, 211, 136, 0.82);
  box-shadow:
    0 0 0 3px rgba(242, 211, 136, 0.34),
    0 20px 30px rgba(94, 77, 83, 0.12);
  background:
    linear-gradient(180deg, rgba(255, 251, 236, 0.96), rgba(247, 251, 250, 0.98)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.22), transparent 42%);
}

.presentation-slide__sections,
.presentation-slide__objectives {
  width: min(860px, 100%);
  display: grid;
  gap: 1rem;
}

.presentation-slide__section,
.presentation-slide__objective {
  display: grid;
  gap: 0.65rem;
  padding: 1.35rem 1.45rem;
  border-radius: 28px;
  border: 1px solid rgba(135, 76, 98, 0.1);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.82), rgba(247, 251, 250, 0.68)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.14), transparent 38%);
  box-shadow: 0 18px 30px rgba(44, 32, 37, 0.08);
}

.presentation-slide--standards .presentation-slide__glow--one {
  top: -4%;
  left: -4%;
  width: 400px;
  height: 400px;
  background: rgba(242, 211, 136, 0.18);
  filter: blur(42px);
  opacity: 0.5;
}

.presentation-slide--standards .presentation-slide__glow--two {
  right: -6%;
  bottom: 8%;
  width: 380px;
  height: 380px;
  background: rgba(210, 175, 198, 0.24);
  filter: blur(44px);
  opacity: 0.48;
}

.presentation-slide--standards .presentation-slide__sections {
  gap: 1.2rem;
  margin-top: 0.15rem;
}

.presentation-slide--standards .presentation-slide__section {
  position: relative;
  overflow: hidden;
  padding: 1.5rem 1.55rem;
  border-radius: 30px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(252, 249, 245, 0.9)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.16), transparent 38%);
  border: 1px solid rgba(255, 255, 255, 0.55);
  box-shadow:
    0 16px 40px rgba(12, 4, 10, 0.28),
    0 2px 0 rgba(255, 255, 255, 0.85) inset,
    inset 0 1px 0 rgba(255, 255, 255, 0.75);
}

.presentation-slide--standards .presentation-slide__section-label,
.presentation-slide--standards .presentation-slide__section p {
  color: #874c62;
}

.presentation-slide__section-label,
.presentation-slide__objective-tag {
  display: inline-flex;
  justify-content: center;
  color: var(--color-primary);
  font-size: 0.82rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.presentation-slide__section p,
.presentation-slide__objective p {
  margin: 0;
  font-size: clamp(1rem, 1.9vw, 1.18rem);
  line-height: 1.72;
}

.presentation-slide__start {
  min-width: min(320px, 100%);
  min-height: 64px;
  margin-top: 0.6rem;
  padding-inline: 2rem;
  border: 2px solid rgba(255, 245, 214, 0.88);
  background: linear-gradient(180deg, #ffe28b, #efbf44);
  color: #4a3008;
  font-size: 1.05rem;
  font-weight: 900;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  box-shadow:
    0 28px 42px rgba(242, 211, 136, 0.5),
    0 0 0 8px rgba(255, 248, 222, 0.18);
}

.presentation-slide__start:hover {
  box-shadow:
    0 32px 48px rgba(242, 211, 136, 0.56),
    0 0 0 10px rgba(255, 248, 222, 0.22);
}

@media (max-width: 640px) {
  .presentation-slide__corner-cloud {
    width: min(48vw, 200px);
    opacity: 0.26;
  }

  .presentation-slide__corner-cloud--bl,
  .presentation-slide__corner-cloud--br {
    width: min(42vw, 180px);
  }

  .presentation-slide {
    padding:
      max(1rem, calc(env(safe-area-inset-top) + 0.9rem))
      1rem
      max(9rem, calc(env(safe-area-inset-bottom) + 8rem));
  }

  .presentation-slide__author {
    width: 100%;
  }

  .presentation-slide__stack--artwork {
    min-height: auto;
    padding: 1.35rem;
    border-radius: 28px;
  }

  .presentation-slide__quote {
    padding: 1.15rem 1.1rem;
  }

  .presentation-slide__quote p {
    font-size: 1.2rem;
  }

  .presentation-slide__scene-image--clouds,
  .presentation-slide__scene-image--cta-clouds {
    width: 150vw;
  }

  .presentation-slide__scene-image--castle,
  .presentation-slide__scene-image--cta-castle {
    width: min(52vw, 220px);
    bottom: 7.5rem;
  }

  .presentation-slide__scene-image--king,
  .presentation-slide__scene-image--knight,
  .presentation-slide__scene-image--guardian-left,
  .presentation-slide__scene-image--guardian-center,
  .presentation-slide__scene-image--guardian-right {
    display: none;
  }

  .presentation-slide__scene-image--ring {
    top: auto;
    right: 1rem;
    bottom: 9rem;
    width: 72px;
  }
}
</style>
