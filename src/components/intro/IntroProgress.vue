<script setup>
import { computed } from 'vue'

const props = defineProps({
  slides: {
    type: Array,
    required: true
  },
  currentIndex: {
    type: Number,
    required: true
  }
})

const progressValue = computed(() => {
  if (props.slides.length <= 1) {
    return 100
  }

  return Math.round((props.currentIndex / (props.slides.length - 1)) * 100)
})

const currentSlide = computed(() => props.slides[props.currentIndex] || null)
</script>

<template>
  <section class="page-card intro-progress">
    <header class="intro-progress__header">
      <div class="intro-progress__copy">
        <span class="eyebrow">Story Progress</span>
        <div>
          <strong>Scene {{ currentIndex + 1 }} of {{ slides.length }}</strong>
          <p>{{ currentSlide?.progressLabel }}</p>
        </div>
      </div>
      <span class="intro-progress__percent">{{ progressValue }}%</span>
    </header>

    <div class="intro-progress__track" aria-hidden="true">
      <span class="intro-progress__fill" :style="{ width: `${progressValue}%` }"></span>
    </div>

    <div class="intro-progress__steps" aria-label="Intro slide progress">
      <div
        v-for="(slide, index) in slides"
        :key="slide.id"
        class="intro-progress__step"
        :class="{
          'intro-progress__step--active': index === currentIndex,
          'intro-progress__step--complete': index < currentIndex
        }"
      >
        <span>{{ index + 1 }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.intro-progress {
  display: grid;
  gap: 1rem;
  padding: 1.15rem 1.25rem;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.82)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 42%);
}

.intro-progress__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.intro-progress__copy {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.9rem;
}

.intro-progress__copy strong {
  display: block;
  color: var(--color-primary);
  font-size: 0.98rem;
}

.intro-progress__copy p {
  margin: 0.15rem 0 0;
  color: var(--color-text-soft);
  font-size: 0.92rem;
}

.intro-progress__percent {
  color: var(--color-primary);
  font-weight: 900;
  font-size: 1rem;
}

.intro-progress__track {
  position: relative;
  height: 12px;
  border-radius: 999px;
  background: rgba(135, 76, 98, 0.1);
  overflow: hidden;
}

.intro-progress__fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--color-primary), var(--color-accent));
  transition: width 280ms ease;
}

.intro-progress__steps {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.intro-progress__step {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(135, 76, 98, 0.16);
  background: rgba(255, 255, 255, 0.7);
  color: var(--color-text-soft);
  font-weight: 800;
  transition:
    transform var(--transition-base),
    background var(--transition-base),
    color var(--transition-base),
    border-color var(--transition-base);
}

.intro-progress__step--active {
  transform: translateY(-2px) scale(1.04);
  border-color: transparent;
  background: linear-gradient(180deg, var(--color-primary), #6f3d53);
  color: #fff;
  box-shadow: 0 12px 20px rgba(135, 76, 98, 0.22);
}

.intro-progress__step--complete {
  border-color: rgba(79, 138, 120, 0.25);
  background: rgba(167, 210, 203, 0.78);
  color: #355d53;
}

@media (max-width: 680px) {
  .intro-progress__header {
    align-items: flex-start;
    flex-direction: column;
  }

  .intro-progress__copy {
    align-items: flex-start;
    flex-direction: column;
  }

  .intro-progress__step {
    width: 34px;
    height: 34px;
  }
}
</style>
