<script setup>
defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Quest Complete'
  },
  message: {
    type: String,
    default: ''
  },
  primaryLabel: {
    type: String,
    default: 'Continue'
  },
  secondaryLabel: {
    type: String,
    default: 'Stay Here'
  }
})

const emit = defineEmits(['primary', 'secondary'])
</script>

<template>
  <div v-if="open" class="completion-modal">
    <div class="completion-modal__scrim" @click="emit('secondary')"></div>
    <section class="completion-modal__panel page-card section-card stack-md">
      <span class="eyebrow">Quest Cleared</span>
      <h2 class="heading-md">{{ title }}</h2>
      <p class="text-soft">{{ message }}</p>
      <div class="pill-row">
        <button class="button button-accent" type="button" @click="emit('primary')">
          {{ primaryLabel }}
        </button>
        <button class="button button-ghost" type="button" @click="emit('secondary')">
          {{ secondaryLabel }}
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.completion-modal {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 1rem;
}

.completion-modal__scrim {
  position: absolute;
  inset: 0;
  background: rgba(39, 66, 61, 0.28);
  backdrop-filter: blur(4px);
}

.completion-modal__panel {
  position: relative;
  width: min(560px, 100%);
  max-height: min(88vh, 42rem);
  overflow-x: hidden;
  overflow-y: auto;
}
</style>
