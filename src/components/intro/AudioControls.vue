<script setup>
defineEmits([
  'toggle-music',
  'toggle-sfx',
  'toggle-narration',
  'pause-narration',
  'unlock-audio'
])

defineProps({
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
  speechSupported: {
    type: Boolean,
    default: false
  },
  isSpeaking: {
    type: Boolean,
    default: false
  },
  isNarrationPaused: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <aside class="page-card audio-controls" aria-label="Intro audio controls">
    <div class="audio-controls__header">
      <div>
        <strong>Quest Audio</strong>
        <p>Music, sound effects, and narration for the intro sequence.</p>
      </div>

      <button
        v-if="autoplayBlocked"
        class="button button-accent audio-controls__button"
        type="button"
        @click="$emit('unlock-audio')"
      >
        Start Audio
      </button>
    </div>

    <div class="audio-controls__toggles">
      <button
        class="button audio-controls__button"
        :class="musicEnabled ? 'button-primary' : 'button-ghost'"
        type="button"
        :aria-pressed="musicEnabled"
        :disabled="!audioSupported"
        @click="$emit('toggle-music')"
      >
        {{ musicEnabled ? 'Music On' : 'Music Off' }}
      </button>

      <button
        class="button audio-controls__button"
        :class="sfxEnabled ? 'button-secondary' : 'button-ghost'"
        type="button"
        :aria-pressed="sfxEnabled"
        :disabled="!audioSupported"
        @click="$emit('toggle-sfx')"
      >
        {{ sfxEnabled ? 'SFX On' : 'SFX Off' }}
      </button>

      <button
        class="button audio-controls__button"
        :class="narrationEnabled ? 'button-accent' : 'button-ghost'"
        type="button"
        :aria-pressed="narrationEnabled"
        @click="$emit('toggle-narration')"
      >
        {{ narrationEnabled ? 'Narration On' : 'Narration Off' }}
      </button>
    </div>

    <div class="audio-controls__narration">
      <button
        class="button button-ghost audio-controls__button"
        type="button"
        :disabled="!speechSupported || (!isSpeaking && !isNarrationPaused)"
        @click="$emit('pause-narration')"
      >
        {{ isNarrationPaused ? 'Resume Narration' : 'Pause Narration' }}
      </button>

    </div>

    <p v-if="autoplayBlocked" class="audio-controls__note">
      Your browser is waiting for a tap or click before intro audio can begin.
    </p>
    <p v-else-if="!speechSupported" class="audio-controls__note">
      Browser voice narration is not available here. Visible captions remain on screen.
    </p>
    <p v-else class="audio-controls__note">
      Narration starts only when the narration toggle is on. Turn the toggle off to stop it completely.
    </p>
  </aside>
</template>

<style scoped>
.audio-controls {
  display: grid;
  gap: 0.9rem;
  padding: 1rem 1.05rem;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.84)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.14), transparent 42%);
}

.audio-controls__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.audio-controls__header strong {
  display: block;
  color: var(--color-primary);
  font-size: 1rem;
}

.audio-controls__header p,
.audio-controls__note {
  margin: 0.18rem 0 0;
  color: var(--color-text-soft);
  line-height: 1.55;
  font-size: 0.9rem;
}

.audio-controls__toggles,
.audio-controls__narration {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.audio-controls__button {
  min-height: 44px;
}

@media (max-width: 680px) {
  .audio-controls__header {
    flex-direction: column;
  }

  .audio-controls__toggles,
  .audio-controls__narration {
    display: grid;
    grid-template-columns: 1fr;
  }

  .audio-controls__button {
    width: 100%;
  }
}
</style>
