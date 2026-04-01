<script setup>
defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  eyebrow: {
    type: String,
    default: ''
  },
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  },
  tone: {
    type: String,
    default: 'default'
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="quest-transition">
      <div v-if="visible" class="quest-transition" :class="`quest-transition--${tone}`" aria-live="polite">
        <div class="quest-transition__scrim"></div>
        <div class="quest-transition__panel">
          <span v-if="eyebrow" class="eyebrow quest-transition__eyebrow">{{ eyebrow }}</span>
          <h2 class="heading-lg quest-transition__title">{{ title }}</h2>
          <p v-if="subtitle" class="quest-transition__subtitle">{{ subtitle }}</p>
          <div class="quest-transition__line"></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.quest-transition {
  position: fixed;
  inset: 0;
  z-index: 65;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  pointer-events: none;
}

.quest-transition__scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at center, rgba(242, 211, 136, 0.12), transparent 28%),
    rgba(20, 17, 20, 0.28);
  backdrop-filter: blur(10px);
}

.quest-transition__panel {
  position: relative;
  z-index: 1;
  width: min(560px, 100%);
  display: grid;
  justify-items: center;
  gap: 0.9rem;
  padding: clamp(1.5rem, 4vw, 2rem);
  border-radius: 32px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background:
    linear-gradient(180deg, rgba(135, 76, 98, 0.96), rgba(109, 61, 82, 0.94)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.16), transparent 40%);
  box-shadow: 0 28px 54px rgba(18, 14, 17, 0.26);
  text-align: center;
  color: #fff8fb;
}

.quest-transition--success .quest-transition__panel {
  background:
    linear-gradient(180deg, rgba(79, 138, 120, 0.96), rgba(64, 114, 99, 0.94)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.16), transparent 40%);
}

.quest-transition--final .quest-transition__panel {
  background:
    linear-gradient(180deg, rgba(135, 76, 98, 0.98), rgba(96, 53, 70, 0.96)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.2), transparent 42%);
}

.quest-transition__eyebrow {
  background: rgba(255, 255, 255, 0.12);
  color: #fff3c7;
}

.quest-transition__title {
  max-width: 18ch;
}

.quest-transition__subtitle {
  margin: 0;
  max-width: 34ch;
  line-height: 1.7;
  color: rgba(255, 248, 251, 0.88);
}

.quest-transition__line {
  width: min(220px, 60%);
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, rgba(242, 211, 136, 0.96), transparent);
}

.quest-transition-enter-active,
.quest-transition-leave-active {
  transition:
    opacity 320ms ease,
    transform 320ms ease;
}

.quest-transition-enter-active .quest-transition__panel,
.quest-transition-leave-active .quest-transition__panel {
  transition:
    opacity 320ms ease,
    transform 320ms ease;
}

.quest-transition-enter-from,
.quest-transition-leave-to {
  opacity: 0;
}

.quest-transition-enter-from .quest-transition__panel,
.quest-transition-leave-to .quest-transition__panel {
  opacity: 0;
  transform: scale(0.96) translateY(12px);
}

@media (prefers-reduced-motion: reduce) {
  .quest-transition-enter-active,
  .quest-transition-leave-active,
  .quest-transition-enter-active .quest-transition__panel,
  .quest-transition-leave-active .quest-transition__panel {
    transition: none !important;
  }
}
</style>
