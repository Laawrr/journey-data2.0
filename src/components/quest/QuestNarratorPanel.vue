<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { normalizeNarrationText, useNarration } from '@/composables/useNarration'

const props = defineProps({
  narrator: {
    type: Object,
    default: null
  },
  compact: {
    type: Boolean,
    default: false
  }
})

const scriptContainerRef = ref(null)
const wordRefs = ref([])
const hasPlayed = ref(false)
const activeCharIndex = ref(0)
const activeWordIndex = ref(-1)
const manualScrollLockUntil = ref(0)
const MANUAL_SCROLL_LOCK_MS = 1800

const {
  narrationEnabled,
  speechSupported,
  isSpeaking,
  isPaused,
  speak,
  pauseSpeaking,
  resumeSpeaking,
  stopSpeaking,
  setNarrationEnabled
} = useNarration()

function buildTranscriptWords(script = '') {
  const normalizedScript = normalizeNarrationText(script)

  if (!normalizedScript) {
    return []
  }

  return Array.from(normalizedScript.matchAll(/\S+/g)).map((match, index) => ({
    id: `word-${index}`,
    text: match[0],
    start: match.index ?? 0,
    end: (match.index ?? 0) + match[0].length
  }))
}

const transcriptText = computed(() => normalizeNarrationText(props.narrator?.script))
const transcriptWords = computed(() => buildTranscriptWords(transcriptText.value))
const hasScript = computed(() => transcriptWords.value.length > 0)
const statusText = computed(() => {
  if (!hasScript.value) {
    return 'Narration text is not available for this stage yet.'
  }

  if (!speechSupported.value) {
    return 'Voice playback is unavailable in this browser, but the guided transcript remains visible for reading.'
  }

  if (!narrationEnabled.value) {
    return 'Turn narration on, then press Play to start the guided reading.'
  }

  if (isPaused.value) {
    return 'Narration is paused on the highlighted word. Press Resume to continue from the same spot.'
  }

  if (isSpeaking.value) {
    return 'Narration is playing. The highlighted word and transcript stay synchronized while you read.'
  }

  return hasPlayed.value ? 'Narration is ready to replay from the beginning.' : 'Narration is ready.'
})
const playLabel = computed(() => (hasPlayed.value ? 'Replay' : 'Play'))
const canPauseOrResume = computed(() => speechSupported.value && (isSpeaking.value || isPaused.value))

function setWordRef(index, element) {
  wordRefs.value[index] = element
}

function markManualScrollIntent() {
  manualScrollLockUntil.value = performance.now() + MANUAL_SCROLL_LOCK_MS
}

function allowAutoScroll() {
  return performance.now() >= manualScrollLockUntil.value
}

function resolveWordIndex(charIndex = 0) {
  const words = transcriptWords.value

  if (!words.length) {
    return -1
  }

  for (let index = 0; index < words.length; index += 1) {
    const word = words[index]

    if (charIndex < word.start) {
      return Math.max(0, index - 1)
    }

    if (charIndex >= word.start && charIndex < word.end) {
      return index
    }
  }

  return words.length - 1
}

function scrollToActiveWord(force = false) {
  nextTick(() => {
    const container = scriptContainerRef.value
    const activeWord = wordRefs.value[activeWordIndex.value]

    if (!container || !activeWord) {
      return
    }

    if (!force && (!allowAutoScroll() || isPaused.value)) {
      return
    }

    const containerRect = container.getBoundingClientRect()
    const wordRect = activeWord.getBoundingClientRect()
    const topSafeZone = containerRect.top + 68
    const bottomSafeZone = containerRect.bottom - 68

    if (!force && wordRect.top >= topSafeZone && wordRect.bottom <= bottomSafeZone) {
      return
    }

    const targetOffset = activeWord.offsetTop - container.clientHeight * 0.42

    container.scrollTo({
      top: Math.max(targetOffset, 0),
      behavior: 'smooth'
    })
  })
}

function syncActiveWord(charIndex = 0, { scroll = true } = {}) {
  activeCharIndex.value = charIndex
  activeWordIndex.value = resolveWordIndex(charIndex)

  if (scroll) {
    scrollToActiveWord()
  }
}

function resetNarrationHighlight({ scrollToStart = true } = {}) {
  activeCharIndex.value = 0
  activeWordIndex.value = -1

  if (scrollToStart) {
    nextTick(() => {
      scriptContainerRef.value?.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    })
  }
}

function speakNarration(script) {
  if (!script) {
    return false
  }

  return speak(script, {
    onStart: () => {
      syncActiveWord(0, { scroll: true })
    },
    onBoundary: (event) => {
      syncActiveWord(event?.charIndex ?? activeCharIndex.value, { scroll: true })
    },
    onPause: (event) => {
      syncActiveWord(event?.charIndex ?? activeCharIndex.value, { scroll: false })
    },
    onResume: (event) => {
      syncActiveWord(event?.charIndex ?? activeCharIndex.value, { scroll: true })
    },
    onEnd: () => {
      resetNarrationHighlight()
    },
    onStop: () => {
      resetNarrationHighlight()
    },
    onError: () => {
      resetNarrationHighlight()
    }
  })
}

function playNarration() {
  if (!hasScript.value || !speechSupported.value) {
    return
  }

  setNarrationEnabled(true)
  hasPlayed.value = true
  manualScrollLockUntil.value = 0
  speakNarration(transcriptText.value)
}

function handleToggle() {
  const enabled = setNarrationEnabled(!narrationEnabled.value)

  if (!enabled) {
    hasPlayed.value = true
    resetNarrationHighlight()
  }
}

function handlePauseResume() {
  if (isPaused.value) {
    resumeSpeaking()
    return
  }

  pauseSpeaking()
}

function handleStop() {
  stopSpeaking('stop')
  hasPlayed.value = true
  resetNarrationHighlight()
}

watch(
  () => props.narrator?.script,
  (nextScript, previousScript) => {
    if (nextScript === previousScript) {
      return
    }

    wordRefs.value = []
    hasPlayed.value = false
    manualScrollLockUntil.value = 0
    resetNarrationHighlight({ scrollToStart: false })

    if (nextScript && narrationEnabled.value && speechSupported.value) {
      const started = speakNarration(normalizeNarrationText(nextScript))
      hasPlayed.value = Boolean(started)
    } else {
      stopSpeaking('replace')
    }
  }
)
</script>

<template>
  <article class="quest-narrator" :class="{ 'quest-narrator--compact': compact }">
    <div class="quest-narrator__header">
      <div class="quest-narrator__copy">
        <span class="eyebrow">Narrator</span>
        <h3 class="heading-sm">{{ narrator?.title || 'Quest narration' }}</h3>
        <p class="text-soft" aria-live="polite">{{ statusText }}</p>
      </div>

      <div class="quest-narrator__controls">
        <button
          class="button button-ghost"
          type="button"
          :disabled="!speechSupported"
          :aria-pressed="narrationEnabled"
          @click="handleToggle"
        >
          {{ narrationEnabled ? 'Narration On' : 'Narration Off' }}
        </button>
        <button class="button button-primary" type="button" :disabled="!hasScript || !speechSupported" @click="playNarration">
          {{ playLabel }}
        </button>
        <button class="button button-secondary" type="button" :disabled="!canPauseOrResume" @click="handlePauseResume">
          {{ isPaused ? 'Resume' : 'Pause' }}
        </button>
        <button class="button button-ghost" type="button" :disabled="!canPauseOrResume" @click="handleStop">
          Stop
        </button>
      </div>
    </div>

    <div
      ref="scriptContainerRef"
      class="quest-narrator__script"
      @wheel.passive="markManualScrollIntent"
      @pointerdown.passive="markManualScrollIntent"
      @touchstart.passive="markManualScrollIntent"
      @touchmove.passive="markManualScrollIntent"
    >
      <span class="quest-narrator__label">{{ narrator?.label || 'Narrator' }}</span>

      <p v-if="hasScript" class="quest-narrator__text">
        <template v-for="(word, index) in transcriptWords" :key="word.id">
          <span
            :ref="(element) => setWordRef(index, element)"
            class="quest-narrator__word"
            :class="{
              'quest-narrator__word--read': activeWordIndex > index,
              'quest-narrator__word--active': index === activeWordIndex
            }"
          >
            {{ word.text }}
          </span>
          <span v-if="index < transcriptWords.length - 1" class="quest-narrator__space" aria-hidden="true"> </span>
        </template>
      </p>

      <p v-else class="quest-narrator__empty">
        No narration transcript is available for this quest yet.
      </p>
    </div>
  </article>
</template>

<style scoped>
.quest-narrator {
  position: sticky;
  top: clamp(0.75rem, 2vw, 1.25rem);
  z-index: 4;
  align-self: start;
  display: grid;
  gap: 1rem;
  min-width: 0;
  max-width: 100%;
  padding: 1.1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.42);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 34%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.74), rgba(247, 251, 250, 0.6)),
    rgba(255, 255, 255, 0.18);
  box-shadow: 0 14px 30px rgba(89, 122, 116, 0.08);
  backdrop-filter: blur(16px) saturate(135%);
  -webkit-backdrop-filter: blur(16px) saturate(135%);
}

.quest-narrator__header {
  display: grid;
  gap: 0.9rem;
}

.quest-narrator__copy {
  display: grid;
  gap: 0.55rem;
  min-width: 0;
}

.quest-narrator__copy h3,
.quest-narrator__copy p,
.quest-narrator__text,
.quest-narrator__empty {
  margin: 0;
}

.quest-narrator__controls {
  display: flex;
  gap: 0.65rem;
  flex-wrap: wrap;
  justify-content: flex-start;
}

.quest-narrator__script {
  display: grid;
  gap: 0.75rem;
  max-height: clamp(12rem, 36vh, 20rem);
  overflow: auto;
  padding: 0.95rem 1rem;
  border-radius: calc(var(--radius-lg) - 8px);
  border: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.62);
  overscroll-behavior: contain;
  scroll-behavior: smooth;
}

.quest-narrator__label {
  position: sticky;
  top: 0;
  z-index: 1;
  padding-bottom: 0.15rem;
  background: rgba(255, 255, 255, 0.94);
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-narrator__text,
.quest-narrator__empty {
  line-height: 1.9;
  color: var(--color-text);
}

.quest-narrator__word {
  display: inline;
  border-radius: 0.5rem;
  padding: 0.06rem 0.12rem;
  transition:
    background 160ms ease,
    color 160ms ease,
    box-shadow 160ms ease,
    opacity 160ms ease;
}

.quest-narrator__word--read {
  color: var(--color-text-soft);
}

.quest-narrator__word--active {
  background: rgba(135, 76, 98, 0.14);
  color: var(--color-primary);
  box-shadow: inset 0 0 0 1px rgba(135, 76, 98, 0.18);
}

.quest-narrator__space {
  white-space: pre;
}

.quest-narrator--compact {
  position: static;
  gap: 0.9rem;
  padding: 1rem 1.05rem;
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.16), transparent 34%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.82), rgba(247, 251, 250, 0.66)),
    rgba(255, 255, 255, 0.24);
  box-shadow: 0 12px 24px rgba(89, 122, 116, 0.08);
}

.quest-narrator--compact .quest-narrator__header {
  gap: 0.8rem;
}

.quest-narrator--compact .quest-narrator__controls {
  gap: 0.55rem;
}

.quest-narrator--compact .quest-narrator__controls .button {
  min-height: 40px;
  padding-inline: 0.95rem;
}

.quest-narrator--compact .quest-narrator__script {
  max-height: clamp(12rem, 28vh, 15rem);
  background: rgba(255, 255, 255, 0.72);
}

@media (min-width: 760px) {
  .quest-narrator--compact .quest-narrator__header {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
  }

  .quest-narrator--compact .quest-narrator__controls {
    justify-content: flex-end;
  }
}

@media (max-width: 900px) {
  .quest-narrator {
    position: static;
  }
}

@media (max-width: 640px) {
  .quest-narrator {
    padding: 1rem;
  }

  .quest-narrator__controls {
    width: 100%;
  }

  .quest-narrator__controls .button {
    flex: 1 1 calc(50% - 0.4rem);
    min-width: 0;
  }

  .quest-narrator__script {
    max-height: min(18rem, 44vh);
  }
}
</style>
