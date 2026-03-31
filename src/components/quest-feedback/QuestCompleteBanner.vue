<script setup>
defineProps({
  open: {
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
  message: {
    type: String,
    default: ''
  },
  tone: {
    type: String,
    default: 'success'
  }
})

const emit = defineEmits(['close'])
</script>

<template>
  <Transition name="quest-banner">
    <div v-if="open" class="quest-banner" :class="`quest-banner--${tone}`" aria-live="polite">
      <div class="quest-banner__content">
        <span v-if="eyebrow" class="eyebrow quest-banner__eyebrow">{{ eyebrow }}</span>
        <strong>{{ title }}</strong>
        <p>{{ message }}</p>
      </div>
      <button class="quest-banner__close" type="button" aria-label="Dismiss banner" @click="emit('close')">
        Close
      </button>
    </div>
  </Transition>
</template>

<style scoped>
.quest-banner {
  position: fixed;
  top: max(5rem, calc(env(safe-area-inset-top) + 4.5rem));
  left: 50%;
  z-index: 62;
  width: min(560px, calc(100% - 1.5rem));
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
  padding: 1rem 1.1rem;
  border-radius: 24px;
  border: 1px solid rgba(79, 138, 120, 0.22);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.16), transparent 30%),
    rgba(247, 251, 250, 0.96);
  box-shadow: 0 18px 36px rgba(31, 24, 29, 0.16);
  transform: translateX(-50%);
}

.quest-banner--final {
  border-color: rgba(242, 211, 136, 0.34);
}

.quest-banner__content {
  display: grid;
  gap: 0.35rem;
}

.quest-banner__eyebrow {
  justify-self: start;
}

.quest-banner__content strong {
  color: var(--color-primary);
  font-size: 1rem;
}

.quest-banner__content p {
  margin: 0;
  color: var(--color-text-soft);
  line-height: 1.55;
}

.quest-banner__close {
  border: 0;
  background: transparent;
  color: var(--color-text-soft);
  font-weight: 800;
}

.quest-banner-enter-active,
.quest-banner-leave-active {
  transition:
    opacity 220ms ease,
    transform 220ms ease;
}

.quest-banner-enter-from,
.quest-banner-leave-to {
  opacity: 0;
  transform: translate(-50%, -8px);
}

@media (max-width: 640px) {
  .quest-banner {
    top: max(4.6rem, calc(env(safe-area-inset-top) + 4rem));
    align-items: flex-start;
    padding: 0.95rem 1rem;
    border-radius: 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .quest-banner-enter-active,
  .quest-banner-leave-active {
    transition: none !important;
  }
}
</style>
