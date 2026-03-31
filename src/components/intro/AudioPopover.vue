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
  <aside id="intro-audio-popover" class="audio-popover no-print" aria-label="Quest audio controls">
    <div class="audio-popover__header">
      <div>
        <strong>Quest Audio</strong>
        <p>Music, sound effects, and narration.</p>
      </div>

      <button
        v-if="autoplayBlocked"
        class="button button-accent audio-popover__unlock"
        type="button"
        @click="$emit('unlock-audio')"
      >
        Start Audio
      </button>
    </div>

    <div class="audio-popover__toggles">
      <button
        class="audio-popover__toggle"
        :class="{ 'audio-popover__toggle--on': musicEnabled }"
        type="button"
        :aria-pressed="musicEnabled"
        :disabled="!audioSupported"
        @click="$emit('toggle-music')"
      >
        <span>Music</span>
        <strong>{{ musicEnabled ? 'On' : 'Off' }}</strong>
      </button>

      <button
        class="audio-popover__toggle"
        :class="{ 'audio-popover__toggle--on': sfxEnabled }"
        type="button"
        :aria-pressed="sfxEnabled"
        :disabled="!audioSupported"
        @click="$emit('toggle-sfx')"
      >
        <span>SFX</span>
        <strong>{{ sfxEnabled ? 'On' : 'Off' }}</strong>
      </button>

      <button
        class="audio-popover__toggle"
        :class="{ 'audio-popover__toggle--on': narrationEnabled }"
        type="button"
        :aria-pressed="narrationEnabled"
        @click="$emit('toggle-narration')"
      >
        <span>Narration</span>
        <strong>{{ narrationEnabled ? 'On' : 'Off' }}</strong>
      </button>
    </div>

    <div class="audio-popover__actions">
      <button
        class="button button-ghost"
        type="button"
        :disabled="!speechSupported || (!isSpeaking && !isNarrationPaused)"
        @click="$emit('pause-narration')"
      >
        {{ isNarrationPaused ? 'Resume Narration' : 'Pause Narration' }}
      </button>

    </div>

    <p class="audio-popover__note">
      {{
        !speechSupported
          ? 'Narration playback is not available in this browser, but captions remain visible.'
          : 'Narration starts only when the narration toggle is on. Turn the toggle off to stop it completely.'
      }}
    </p>
  </aside>
</template>

<style scoped>
.audio-popover {
  position: fixed;
  top: max(5.5rem, calc(env(safe-area-inset-top) + 4.9rem));
  right: max(1rem, calc(env(safe-area-inset-right) + 1rem));
  z-index: 34;
  width: min(380px, calc(100vw - 2rem));
  max-height: min(70vh, 32rem);
  overflow: auto;
  display: grid;
  gap: 0.9rem;
  padding: 1rem;
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.8), rgba(247, 251, 250, 0.66)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 42%);
  box-shadow:
    0 28px 44px rgba(35, 25, 29, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.42);
  backdrop-filter: blur(20px);
}

.audio-popover__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.audio-popover__header strong {
  display: block;
  color: var(--color-primary);
  font-size: 1rem;
}

.audio-popover__header p,
.audio-popover__note {
  margin: 0.2rem 0 0;
  color: var(--color-text-soft);
  font-size: 0.9rem;
  line-height: 1.55;
}

.audio-popover__unlock {
  min-height: 40px;
  padding-inline: 0.9rem;
}

.audio-popover__toggles,
.audio-popover__actions {
  display: grid;
  gap: 0.65rem;
}

.audio-popover__toggles {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.audio-popover__toggle {
  display: grid;
  gap: 0.3rem;
  min-height: 72px;
  padding: 0.9rem 0.75rem;
  border: 1px solid rgba(135, 76, 98, 0.12);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.58);
  color: var(--color-text-soft);
  text-align: left;
  transition:
    transform var(--transition-base),
    background var(--transition-base),
    color var(--transition-base),
    box-shadow var(--transition-base);
}

.audio-popover__toggle:hover {
  transform: translateY(-1px);
}

.audio-popover__toggle span {
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.audio-popover__toggle strong {
  color: var(--color-primary);
  font-size: 1rem;
}

.audio-popover__toggle--on {
  background: linear-gradient(180deg, rgba(167, 210, 203, 0.5), rgba(255, 255, 255, 0.7));
  box-shadow: 0 12px 20px rgba(89, 122, 116, 0.08);
}

.audio-popover__actions .button {
  justify-content: flex-start;
}

@media (max-width: 640px) {
  .audio-popover {
    top: max(4.8rem, calc(env(safe-area-inset-top) + 4.2rem));
    right: 0.75rem;
    left: 0.75rem;
    width: auto;
    max-height: min(62vh, 28rem);
    border-radius: 24px;
  }

  .audio-popover__header {
    flex-direction: column;
  }

  .audio-popover__toggles {
    grid-template-columns: 1fr;
  }
}
</style>
