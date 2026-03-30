<script setup>
import { computed } from 'vue'
import TypewriterText from '@/components/common/TypewriterText.vue'

const props = defineProps({
  guardian: {
    type: Object,
    required: true
  },
  animate: {
    type: Boolean,
    default: true
  },
  delay: {
    type: Number,
    default: 0
  },
  showMantra: {
    type: Boolean,
    default: true
  }
})

const cardStyle = computed(() => ({
  '--delay': `${props.delay}s`
}))
</script>

<template>
  <article
    class="guardian-card"
    :class="[
      `guardian-card--${guardian.accent}`,
      {
        'animate-fade-up': animate,
        'soft-bob': animate
      }
    ]"
    :style="cardStyle"
  >
    <div class="guardian-card__halo guardian-pulse" aria-hidden="true"></div>

    <header class="guardian-card__header">
      <div class="guardian-card__sigil">{{ guardian.emblem }}</div>

      <div class="guardian-card__copy">
        <span class="guardian-card__speaker">{{ guardian.speaker }}</span>
        <h3>{{ guardian.title }}</h3>
      </div>
    </header>

    <p class="guardian-card__summary">{{ guardian.description }}</p>
    <p class="guardian-card__detail">{{ guardian.detail }}</p>

    <div class="guardian-card__traits">
      <span>{{ guardian.crest }}</span>
      <span>{{ guardian.emblem }}</span>
    </div>

    <div v-if="showMantra" class="guardian-card__mantra">
      <TypewriterText :text="guardian.mantra" tag="p" :animate="animate" :delay="delay * 1000 + 180" />
    </div>
  </article>
</template>

<style scoped>
.guardian-card {
  position: relative;
  overflow: hidden;
  display: grid;
  gap: 0.95rem;
  padding: 1.2rem;
  border-radius: 24px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.88), rgba(247, 251, 250, 0.96)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.16), transparent 42%);
  box-shadow: 0 18px 30px rgba(94, 77, 83, 0.09);
  transition:
    transform var(--transition-base),
    box-shadow var(--transition-base);
}

.guardian-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 22px 34px rgba(94, 77, 83, 0.12);
}

.guardian-card__halo {
  position: absolute;
  inset: -20% auto auto 50%;
  width: 180px;
  height: 180px;
  translate: -50% 0;
  border-radius: 50%;
  opacity: 0.24;
  pointer-events: none;
}

.guardian-card__header {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.guardian-card__sigil {
  display: grid;
  place-items: center;
  width: 60px;
  height: 60px;
  border-radius: 20px;
  font-family: var(--font-heading);
  font-size: 1.15rem;
  font-weight: 900;
  color: #fff;
  box-shadow: 0 12px 24px rgba(135, 76, 98, 0.16);
}

.guardian-card__speaker {
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.guardian-card__copy h3,
.guardian-card__summary,
.guardian-card__detail,
.guardian-card__mantra p {
  margin: 0;
}

.guardian-card__copy h3 {
  font-family: var(--font-heading);
  font-size: 1.2rem;
}

.guardian-card__summary {
  font-weight: 800;
  color: var(--color-primary);
}

.guardian-card__detail {
  line-height: 1.65;
  color: var(--color-text-soft);
}

.guardian-card__traits {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.guardian-card__traits span,
.guardian-card__mantra {
  border-radius: 999px;
  border: 1px solid rgba(135, 76, 98, 0.1);
  background: rgba(255, 255, 255, 0.68);
}

.guardian-card__traits span {
  padding: 0.45rem 0.8rem;
  font-size: 0.8rem;
  font-weight: 800;
  color: var(--color-text-soft);
}

.guardian-card__mantra {
  padding: 0.8rem 0.95rem;
}

.guardian-card__mantra p {
  line-height: 1.6;
}

.guardian-card--mean .guardian-card__sigil {
  background: linear-gradient(180deg, #874c62, #6e3f53);
}

.guardian-card--mean .guardian-card__halo {
  background: rgba(135, 76, 98, 0.38);
}

.guardian-card--median .guardian-card__sigil {
  background: linear-gradient(180deg, #4f8a78, #447261);
}

.guardian-card--median .guardian-card__halo {
  background: rgba(79, 138, 120, 0.34);
}

.guardian-card--mode .guardian-card__sigil {
  color: #5b4311;
  background: linear-gradient(180deg, #f2d388, #e5c36d);
}

.guardian-card--mode .guardian-card__halo {
  background: rgba(242, 211, 136, 0.42);
}
</style>
