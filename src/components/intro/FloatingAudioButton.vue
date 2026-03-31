<script setup>
import { computed } from 'vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  audioSupported: {
    type: Boolean,
    default: true
  },
  autoplayBlocked: {
    type: Boolean,
    default: false
  },
  musicEnabled: {
    type: Boolean,
    default: true
  },
  sfxEnabled: {
    type: Boolean,
    default: true
  },
  narrationEnabled: {
    type: Boolean,
    default: false
  },
  isSpeaking: {
    type: Boolean,
    default: false
  }
})

defineEmits(['toggle'])

const activeCount = computed(
  () => [props.musicEnabled, props.sfxEnabled, props.narrationEnabled].filter(Boolean).length
)

const buttonLabel = computed(() => {
  if (props.autoplayBlocked) {
    return 'Open quest audio controls. Audio is waiting for a tap.'
  }

  if (!props.audioSupported) {
    return 'Open quest audio controls. Browser audio is limited on this device.'
  }

  return props.isOpen ? 'Close quest audio controls.' : 'Open quest audio controls.'
})
</script>

<template>
  <button
    class="floating-audio-button no-print"
    :class="{
      'floating-audio-button--open': isOpen,
      'floating-audio-button--alert': autoplayBlocked,
      'floating-audio-button--speaking': isSpeaking
    }"
    type="button"
    :aria-expanded="isOpen"
    aria-controls="intro-audio-popover"
    :aria-label="buttonLabel"
    @click="$emit('toggle')"
  >
    <span class="floating-audio-button__status" aria-hidden="true">
      <span class="floating-audio-button__dot"></span>
      {{ autoplayBlocked ? 'Tap to start' : isOpen ? 'Open' : 'Audio' }}
    </span>
    <span class="floating-audio-button__meta" aria-hidden="true">
      {{ autoplayBlocked ? 'Audio locked' : `${activeCount} on` }}
    </span>
  </button>
</template>

<style scoped>
.floating-audio-button {
  position: fixed;
  top: max(1rem, calc(env(safe-area-inset-top) + 0.65rem));
  right: max(1rem, calc(env(safe-area-inset-right) + 1rem));
  z-index: 35;
  display: grid;
  gap: 0.18rem;
  min-width: 132px;
  max-width: calc(100vw - 2rem);
  padding: 0.8rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.32);
  border-radius: 20px;
  color: #fffaf4;
  text-align: left;
  background:
    linear-gradient(180deg, rgba(135, 76, 98, 0.96), rgba(108, 59, 79, 0.92)),
    rgba(255, 255, 255, 0.08);
  box-shadow:
    0 18px 36px rgba(44, 32, 37, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.24);
  backdrop-filter: blur(18px);
  transition:
    transform var(--transition-base),
    box-shadow var(--transition-base),
    background var(--transition-base);
}

.floating-audio-button:hover {
  transform: translateY(-2px);
}

.floating-audio-button--open {
  box-shadow:
    0 22px 42px rgba(44, 32, 37, 0.28),
    0 0 0 6px rgba(255, 255, 255, 0.08);
}

.floating-audio-button--alert {
  background: linear-gradient(180deg, rgba(242, 211, 136, 0.96), rgba(214, 180, 93, 0.94));
  color: #523c10;
}

.floating-audio-button__status {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.92rem;
  font-weight: 900;
}

.floating-audio-button__dot {
  display: inline-grid;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 248, 219, 0.98);
  box-shadow: 0 0 0 6px rgba(255, 255, 255, 0.08);
}

.floating-audio-button__meta {
  color: rgba(255, 250, 244, 0.82);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.floating-audio-button--speaking .floating-audio-button__dot {
  animation: introGlowPulse 2.2s ease-in-out infinite;
}

@media (max-width: 640px) {
  .floating-audio-button {
    min-width: 0;
    padding: 0.72rem 0.88rem;
  }
}
</style>
