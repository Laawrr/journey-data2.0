<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useNarration } from '@/composables/useNarration'

const props = defineProps({
  narrator: {
    type: Object,
    default: null
  }
})

const panelRef = ref(null)
const scriptContainerRef = ref(null)
const lineRefs = ref([])
const hasPlayed = ref(false)
const activeSegmentIndex = ref(-1)
const activeCharIndex = ref(0)
const {
  narrationEnabled,
  speechSupported,
  isSpeaking,
  isPaused,
  speak,
  stopSpeaking,
  togglePauseSpeaking,
  setNarrationEnabled
} = useNarration()

function buildScriptSegments(script = '') {
  const normalizedScript = String(script || '').replace(/\s+/g, ' ').trim()

  if (!normalizedScript) {
    return []
  }

  const sentenceMatches = normalizedScript.match(/[^.!?]+[.!?]?/g) || [normalizedScript]
  let cursor = 0

  return sentenceMatches
    .map((sentence, index) => {
      const text = sentence.trim()

      if (!text) {
        return null
      }

      const start = normalizedScript.indexOf(text, cursor)
      const safeStart = start >= 0 ? start : cursor
      const end = safeStart + text.length
      cursor = end

      return {
        id: index,
        text,
        start: safeStart,
        end
      }
    })
    .filter(Boolean)
}

const scriptSegments = computed(() => buildScriptSegments(props.narrator?.script))
const hasScript = computed(() => scriptSegments.value.length > 0)
const statusText = computed(() => {
  if (!hasScript.value) {
    return 'Narration text is not available for this stage yet.'
  }

  if (!speechSupported.value) {
    return 'Voice playback is unavailable in this browser, but the narration transcript stays visible below.'
  }

  if (!narrationEnabled.value) {
    return 'Turn narration on or press Play to start the guided reading.'
  }

  if (isPaused.value) {
    return 'Narration is paused.'
  }

  if (isSpeaking.value) {
    return 'Narration is currently playing and the transcript follows the active line.'
  }

  return hasPlayed.value ? 'Narration is ready to replay.' : 'Narration is ready.'
})

function setLineRef(index, element) {
  lineRefs.value[index] = element
}

function scrollToActiveSegment() {
  nextTick(() => {
    const container = scriptContainerRef.value
    const activeLine = lineRefs.value[activeSegmentIndex.value]

    if (!container || !activeLine) {
      return
    }

    const targetOffset = activeLine.offsetTop - container.clientHeight / 2 + activeLine.clientHeight / 2
    container.scrollTo({
      top: Math.max(targetOffset, 0),
      behavior: 'smooth'
    })
  })
}

function syncActiveSegment(charIndex = 0) {
  activeCharIndex.value = charIndex

  const nextIndex = scriptSegments.value.findIndex((segment) => charIndex < segment.end)
  activeSegmentIndex.value = nextIndex >= 0 ? nextIndex : Math.max(scriptSegments.value.length - 1, 0)
  scrollToActiveSegment()
}

function resetNarrationHighlight() {
  activeSegmentIndex.value = -1
  activeCharIndex.value = 0
  nextTick(() => {
    scriptContainerRef.value?.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  })
}

function speakNarration(script) {
  if (!script) {
    return false
  }

  panelRef.value?.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest'
  })

  return speak(script, {
    onStart: () => {
      activeSegmentIndex.value = 0
      scrollToActiveSegment()
    },
    onBoundary: (event) => {
      syncActiveSegment(event?.charIndex ?? activeCharIndex.value)
    },
    onPause: (event) => {
      syncActiveSegment(event?.charIndex ?? activeCharIndex.value)
    },
    onResume: (event) => {
      syncActiveSegment(event?.charIndex ?? activeCharIndex.value)
    },
    onEnd: resetNarrationHighlight,
    onStop: resetNarrationHighlight,
    onError: resetNarrationHighlight
  })
}

async function playNarration() {
  if (!hasScript.value) {
    return
  }

  setNarrationEnabled(true)
  stopSpeaking('replace')
  speakNarration(props.narrator?.script || '')
  hasPlayed.value = true
}

function handleToggle() {
  const enabled = setNarrationEnabled(!narrationEnabled.value)

  if (!enabled) {
    hasPlayed.value = true
    resetNarrationHighlight()
  }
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

    lineRefs.value = []
    hasPlayed.value = false
    resetNarrationHighlight()

    if (nextScript && narrationEnabled.value) {
      stopSpeaking('replace')
      speakNarration(nextScript)
    }
  }
)
</script>

<template>
  <article ref="panelRef" class="quest-narrator">
    <div class="quest-narrator__header">
      <div class="quest-narrator__copy">
        <span class="eyebrow">Narrator</span>
        <h3 class="heading-sm">{{ narrator?.title || 'Quest narration' }}</h3>
        <p class="text-soft">{{ statusText }}</p>
      </div>

      <div class="quest-narrator__controls">
        <button class="button button-ghost" type="button" :aria-pressed="narrationEnabled" @click="handleToggle">
          {{ narrationEnabled ? 'Narration On' : 'Narration Off' }}
        </button>
        <button class="button button-primary" type="button" :disabled="!hasScript" @click="playNarration">
          {{ hasPlayed ? 'Replay' : 'Play' }}
        </button>
        <button
          class="button button-secondary"
          type="button"
          :disabled="!speechSupported || (!isSpeaking && !isPaused)"
          @click="togglePauseSpeaking"
        >
          {{ isPaused ? 'Resume' : 'Pause' }}
        </button>
        <button
          class="button button-ghost"
          type="button"
          :disabled="!speechSupported || (!isSpeaking && !isPaused)"
          @click="handleStop"
        >
          Stop
        </button>
      </div>
    </div>

    <div ref="scriptContainerRef" class="quest-narrator__script">
      <span class="quest-narrator__label">{{ narrator?.label || 'Narrator' }}</span>
      <p
        v-for="(segment, index) in scriptSegments"
        :key="segment.id"
        :ref="(element) => setLineRef(index, element)"
        class="quest-narrator__segment"
        :class="{
          'quest-narrator__segment--active': index === activeSegmentIndex,
          'quest-narrator__segment--dimmed': activeSegmentIndex >= 0 && index !== activeSegmentIndex
        }"
      >
        {{ segment.text }}
      </p>
    </div>
  </article>
</template>

<style scoped>
.quest-narrator {
  display: grid;
  gap: 1rem;
  min-width: 0;
  height: 100%;
  padding: 1.1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.42);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 34%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.6), rgba(247, 251, 250, 0.4)),
    rgba(255, 255, 255, 0.14);
  box-shadow: 0 14px 30px rgba(89, 122, 116, 0.08);
  backdrop-filter: blur(16px) saturate(135%);
  -webkit-backdrop-filter: blur(16px) saturate(135%);
}

.quest-narrator__header {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  align-items: start;
  flex-wrap: wrap;
  padding-bottom: 0.25rem;
  background: linear-gradient(180deg, rgba(248, 251, 250, 0.92), rgba(248, 251, 250, 0.72));
}

.quest-narrator__copy {
  display: grid;
  gap: 0.55rem;
  min-width: 0;
  flex: 1 1 280px;
}

.quest-narrator__copy h3,
.quest-narrator__copy p,
.quest-narrator__segment {
  margin: 0;
}

.quest-narrator__controls {
  display: flex;
  gap: 0.65rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.quest-narrator__script {
  display: grid;
  gap: 0.55rem;
  max-height: 240px;
  overflow: auto;
  padding: 0.95rem 1rem;
  border-radius: calc(var(--radius-lg) - 8px);
  border: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.54);
  scroll-behavior: smooth;
}

.quest-narrator__label {
  position: sticky;
  top: 0;
  z-index: 1;
  padding-bottom: 0.15rem;
  background: rgba(255, 255, 255, 0.92);
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quest-narrator__segment {
  padding: 0.6rem 0.75rem;
  border-radius: 14px;
  line-height: 1.7;
  color: var(--color-text);
  transition:
    background 180ms ease,
    color 180ms ease,
    box-shadow 180ms ease,
    opacity 180ms ease;
}

.quest-narrator__segment--active {
  background: rgba(135, 76, 98, 0.12);
  color: var(--color-primary);
  box-shadow: inset 0 0 0 1px rgba(135, 76, 98, 0.16);
}

.quest-narrator__segment--dimmed {
  opacity: 0.62;
}

@media (max-width: 640px) {
  .quest-narrator__controls {
    width: 100%;
    justify-content: flex-start;
  }

  .quest-narrator__script {
    max-height: 220px;
  }
}
</style>
