<script setup>
defineEmits(['back', 'next', 'skip'])

defineProps({
  currentIndex: {
    type: Number,
    required: true
  },
  total: {
    type: Number,
    required: true
  },
  isFirst: {
    type: Boolean,
    default: false
  },
  isLast: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <nav class="intro-navigation no-print" aria-label="Intro presentation navigation">
    <button class="button button-ghost" type="button" :disabled="isFirst" @click="$emit('back')">
      Back
    </button>

    <div class="intro-navigation__center">
      <div class="intro-navigation__dots" aria-hidden="true">
        <span
          v-for="index in total"
          :key="index"
          class="intro-navigation__dot"
          :class="{
            'intro-navigation__dot--active': currentIndex === index - 1,
            'intro-navigation__dot--complete': currentIndex > index - 1
          }"
        ></span>
      </div>

      <button v-if="!isLast" class="intro-navigation__skip" type="button" @click="$emit('skip')">
        Skip
      </button>
      <span v-else class="intro-navigation__scene-label">Final Scene</span>
    </div>

    <button v-if="!isLast" class="button button-primary" type="button" @click="$emit('next')">
      Next
    </button>
    <div v-else class="intro-navigation__spacer"></div>
  </nav>
</template>

<style scoped>
.intro-navigation {
  position: fixed;
  left: 50%;
  bottom: max(1rem, calc(env(safe-area-inset-bottom) + 0.6rem));
  z-index: 32;
  display: grid;
  grid-template-columns: auto minmax(160px, 1fr) auto;
  align-items: center;
  gap: 1rem;
  width: min(760px, calc(100vw - 2rem));
  padding: 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.76), rgba(247, 251, 250, 0.56)),
    rgba(255, 255, 255, 0.08);
  box-shadow:
    0 22px 36px rgba(35, 25, 29, 0.16),
    inset 0 1px 0 rgba(255, 255, 255, 0.42);
  backdrop-filter: blur(18px);
  transform: translateX(-50%);
}

.intro-navigation__center {
  display: grid;
  gap: 0.45rem;
  justify-items: center;
}

.intro-navigation__dots {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.intro-navigation__dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(135, 76, 98, 0.18);
  transition:
    transform var(--transition-base),
    background var(--transition-base),
    box-shadow var(--transition-base);
}

.intro-navigation__dot--active {
  transform: scale(1.18);
  background: var(--color-primary);
  box-shadow: 0 0 0 5px rgba(135, 76, 98, 0.12);
}

.intro-navigation__dot--complete {
  background: rgba(79, 138, 120, 0.7);
}

.intro-navigation__skip,
.intro-navigation__scene-label {
  color: var(--color-text-soft);
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.intro-navigation__skip {
  border: 0;
  background: transparent;
}

.intro-navigation__spacer {
  width: 114px;
}

@media (max-width: 640px) {
  .intro-navigation {
    grid-template-columns: 1fr;
    border-radius: 28px;
    justify-items: stretch;
    padding: 0.8rem;
  }

  .intro-navigation .button,
  .intro-navigation__spacer {
    width: 100%;
  }

  .intro-navigation__spacer {
    display: none;
  }
}
</style>
