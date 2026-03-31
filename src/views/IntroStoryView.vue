<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AudioPopover from '@/components/intro/AudioPopover.vue'
import FloatingAudioButton from '@/components/intro/FloatingAudioButton.vue'
import IntroNavigation from '@/components/intro/IntroNavigation.vue'
import PresentationSlide from '@/components/intro/PresentationSlide.vue'
import { useAudioManager } from '@/composables/useAudioManager'
import { useNarration } from '@/composables/useNarration'
import { INTRO_SLIDES } from '@/data/introSlides'
import { resolvePostIntroRoute } from '@/services/introState'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'

const authStore = useAuthStore()
const progressStore = useProgressStore()
const route = useRoute()
const router = useRouter()

const slides = INTRO_SLIDES
const currentIndex = ref(0)
const isStarting = ref(false)
const isAudioPanelOpen = ref(false)
const audioOverlayRef = ref(null)
const slideViewportRef = ref(null)
const activeNarrationBlockId = ref('')

const {
  audioSupported,
  autoplayBlocked,
  musicEnabled,
  sfxEnabled,
  playMusic,
  stopMusic,
  playSfx,
  toggleMusic,
  toggleSfx,
  setMusicIntensity,
  unlockAudio
} = useAudioManager()

const {
  narrationEnabled,
  speechSupported,
  isSpeaking,
  isPaused: isNarrationPaused,
  speak,
  togglePauseSpeaking,
  stopSpeaking,
  toggleNarration
} = useNarration()

const currentSlide = computed(() => slides[currentIndex.value])
const isFirstSlide = computed(() => currentIndex.value === 0)
const isLastSlide = computed(() => currentIndex.value === slides.length - 1)

let mediaTimers = []

function cleanNarrationText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function getSlideNarrationBlocks(slide) {
  if (!slide) {
    return []
  }

  switch (slide.variant) {
    case 'title':
      return [
        { id: 'title', text: slide.title },
        { id: 'subtitle', text: slide.subtitle },
        ...(slide.authors || []).map((author, index) => ({
          id: `author-${index}`,
          text: author
        }))
      ]
    case 'story':
      return [
        { id: 'title', text: slide.title },
        ...(slide.dialogue || []).map((bubble, index) => ({
          id: `dialogue-${index}`,
          text: bubble.text
        })),
        slide.quote
          ? {
              id: 'quote',
              text: `${slide.quote.speaker}. ${slide.quote.text}`
            }
          : null,
        ...(slide.closingLines || []).map((line, index) => ({
          id: `closing-${index}`,
          text: line
        }))
      ].filter(Boolean)
    case 'standards':
      return [
        { id: 'title', text: slide.title },
        ...(slide.sections || []).map((section, index) => ({
          id: `section-${index}`,
          text: `${section.label}. ${section.text}`
        }))
      ]
    case 'objectives':
      return [
        { id: 'title', text: slide.title },
        ...(slide.objectives || []).map((objective, index) => ({
          id: `objective-${index}`,
          text: `${objective.title}. ${objective.text}`
        }))
      ]
    case 'cta':
      return [
        { id: 'title', text: slide.title },
        { id: 'supporting-text', text: slide.supportingText }
      ]
    default:
      return slide.narrationText ? [{ id: 'content', text: slide.narrationText }] : []
  }
}

function createNarrationPayload(slide) {
  const blocks = getSlideNarrationBlocks(slide)
    .map((block) => ({
      ...block,
      text: cleanNarrationText(block.text)
    }))
    .filter((block) => block.text)

  let cursor = 0

  const normalizedBlocks = blocks.map((block) => {
    const start = cursor
    const end = start + block.text.length
    cursor = end + 1

    return {
      ...block,
      start,
      end
    }
  })

  return {
    text: normalizedBlocks.map((block) => block.text).join(' '),
    blocks: normalizedBlocks
  }
}

function setActiveNarrationByCharIndex(payload, charIndex = 0) {
  const blocks = payload?.blocks || []

  if (!blocks.length) {
    activeNarrationBlockId.value = ''
    return
  }

  const currentBlock =
    blocks.find((block) => charIndex >= block.start && charIndex < block.end) || blocks[blocks.length - 1]

  activeNarrationBlockId.value = currentBlock?.id || ''
}

function clearMediaTimers() {
  mediaTimers.forEach((timerId) => window.clearTimeout(timerId))
  mediaTimers = []
}

function queueMediaTimer(callback, delay = 0) {
  const timerId = window.setTimeout(callback, delay)
  mediaTimers.push(timerId)
}

async function handleUserGesture() {
  await unlockAudio()
}

async function syncSlideMedia(slide) {
  if (!slide) {
    return
  }

  clearMediaTimers()
  stopSpeaking('slide-change')
  activeNarrationBlockId.value = ''

  setMusicIntensity(slide.musicLevel || 'soft')
  await playMusic('intro', { level: slide.musicLevel || 'soft' })

  ;(slide.soundSequence || []).forEach((cue) => {
    queueMediaTimer(() => {
      playSfx(cue.name)
    }, cue.delay)
  })

  const narrationPayload = createNarrationPayload(slide)

  if (narrationEnabled.value && narrationPayload.text) {
    queueMediaTimer(() => {
      speak(narrationPayload.text, {
        onStart: () => {
          activeNarrationBlockId.value = narrationPayload.blocks[0]?.id || ''
        },
        onBoundary: (event) => {
          setActiveNarrationByCharIndex(narrationPayload, event?.charIndex ?? 0)
        },
        onEnd: () => {
          activeNarrationBlockId.value = ''
        },
        onStop: () => {
          activeNarrationBlockId.value = ''
        },
        onError: () => {
          activeNarrationBlockId.value = ''
        }
      })
    }, 480)
  }
}

function closeAudioPanel() {
  isAudioPanelOpen.value = false
}

async function toggleAudioPanel() {
  await handleUserGesture()
  isAudioPanelOpen.value = !isAudioPanelOpen.value
}

async function goNext() {
  if (isLastSlide.value) {
    return
  }

  closeAudioPanel()
  await handleUserGesture()
  await playSfx('next')
  currentIndex.value += 1
}

async function goBack() {
  if (isFirstSlide.value) {
    return
  }

  closeAudioPanel()
  await handleUserGesture()
  await playSfx('next')
  currentIndex.value -= 1
}

async function skipToFinal() {
  closeAudioPanel()
  await handleUserGesture()
  await playSfx('achievement')
  currentIndex.value = slides.length - 1
}

async function toggleMusicSetting() {
  await handleUserGesture()
  await toggleMusic()
}

function toggleSfxSetting() {
  toggleSfx()
}

async function playNarration() {
  const narrationPayload = createNarrationPayload(currentSlide.value)

  if (narrationPayload.text) {
    await handleUserGesture()
    speak(narrationPayload.text, {
      onStart: () => {
        activeNarrationBlockId.value = narrationPayload.blocks[0]?.id || ''
      },
      onBoundary: (event) => {
        setActiveNarrationByCharIndex(narrationPayload, event?.charIndex ?? 0)
      },
      onEnd: () => {
        activeNarrationBlockId.value = ''
      },
      onStop: () => {
        activeNarrationBlockId.value = ''
      },
      onError: () => {
        activeNarrationBlockId.value = ''
      }
    })
  }
}

function pauseCurrentNarration() {
  togglePauseSpeaking()
}

async function toggleNarrationSetting() {
  const enabled = toggleNarration()

  if (enabled) {
    await playNarration()
  } else {
    stopSpeaking()
    activeNarrationBlockId.value = ''
  }
}

async function startQuest() {
  if (isStarting.value) {
    return
  }

  await handleUserGesture()
  isStarting.value = true
  closeAudioPanel()
  clearMediaTimers()
  stopSpeaking()
  await playSfx('start')

  const redirectPath =
    typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'

  try {
    await new Promise((resolve) => window.setTimeout(resolve, 320))
    progressStore.markIntroCompleted()
    stopMusic()
    await router.push(resolvePostIntroRoute(redirectPath))
  } finally {
    isStarting.value = false
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    closeAudioPanel()
    return
  }

  if (event.key === 'ArrowRight' && !isLastSlide.value) {
    event.preventDefault()
    goNext()
  }

  if (event.key === 'ArrowLeft' && !isFirstSlide.value) {
    event.preventDefault()
    goBack()
  }

  if (event.key === 'Enter' && isLastSlide.value) {
    event.preventDefault()
    startQuest()
  }
}

function handleDocumentPointerDown(event) {
  if (
    isAudioPanelOpen.value &&
    audioOverlayRef.value &&
    !audioOverlayRef.value.contains(event.target)
  ) {
    closeAudioPanel()
  }
}

watch(activeNarrationBlockId, async (blockId) => {
  if (!blockId) {
    return
  }

  await nextTick()

  const container = slideViewportRef.value

  if (!container) {
    return
  }

  const activeBlock = container.querySelector(`[data-narration-id="${blockId}"]`)

  activeBlock?.scrollIntoView({
    behavior: 'smooth',
    block: 'center',
    inline: 'nearest'
  })
})

watch(
  currentSlide,
  (slide) => {
    syncSlideMedia(slide)
  },
  { immediate: true }
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  document.addEventListener('pointerdown', handleDocumentPointerDown)
})

onBeforeUnmount(() => {
  clearMediaTimers()
  stopSpeaking()
  stopMusic()
  window.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('pointerdown', handleDocumentPointerDown)
})
</script>

<template>
  <section class="intro-presentation" @pointerdown.capture="handleUserGesture">
    <div class="intro-presentation__veil intro-presentation__veil--one"></div>
    <div class="intro-presentation__veil intro-presentation__veil--two"></div>
    <div class="intro-presentation__grain"></div>

    <div ref="slideViewportRef" class="intro-presentation__scene">
      <Transition name="presentation-scene" mode="out-in" appear>
        <PresentationSlide
          :key="currentSlide.id"
          :slide="currentSlide"
          :is-starting="isStarting"
          :active-narration-id="activeNarrationBlockId"
          @start="startQuest"
        />
      </Transition>
    </div>

    <div ref="audioOverlayRef" class="intro-presentation__audio-layer">
      <Transition name="audio-popover">
        <AudioPopover
          v-if="isAudioPanelOpen"
          :audio-supported="audioSupported"
          :autoplay-blocked="autoplayBlocked"
          :music-enabled="musicEnabled"
          :sfx-enabled="sfxEnabled"
          :narration-enabled="narrationEnabled"
          :speech-supported="speechSupported"
          :is-speaking="isSpeaking"
          :is-narration-paused="isNarrationPaused"
          @toggle-music="toggleMusicSetting"
          @toggle-sfx="toggleSfxSetting"
          @toggle-narration="toggleNarrationSetting"
          @pause-narration="pauseCurrentNarration"
          @unlock-audio="handleUserGesture"
        />
      </Transition>

      <FloatingAudioButton
        :is-open="isAudioPanelOpen"
        :audio-supported="audioSupported"
        :autoplay-blocked="autoplayBlocked"
        :music-enabled="musicEnabled"
        :sfx-enabled="sfxEnabled"
        :narration-enabled="narrationEnabled"
        :is-speaking="isSpeaking"
        @toggle="toggleAudioPanel"
      />
    </div>

    <IntroNavigation
      :current-index="currentIndex"
      :total="slides.length"
      :is-first="isFirstSlide"
      :is-last="isLastSlide"
      @back="goBack"
      @next="goNext"
      @skip="skipToFinal"
    />
  </section>
</template>

<style scoped>
.intro-presentation {
  position: relative;
  min-height: 100dvh;
  overflow: hidden;
  background: #f2f7f6;
}

.intro-presentation__veil,
.intro-presentation__grain {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.intro-presentation__scene {
  position: relative;
  z-index: 1;
}

.intro-presentation__veil--one {
  background:
    radial-gradient(circle at top left, rgba(242, 211, 136, 0.12), transparent 32%),
    radial-gradient(circle at bottom right, rgba(167, 210, 203, 0.12), transparent 36%);
}

.intro-presentation__veil--two {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.08));
}

.intro-presentation__grain {
  opacity: 0.05;
  background-image:
    linear-gradient(rgba(135, 76, 98, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(135, 76, 98, 0.08) 1px, transparent 1px);
  background-size: 18px 18px;
}

.presentation-scene-enter-active,
.presentation-scene-leave-active {
  transition:
    opacity 360ms ease,
    transform 360ms ease;
}

.presentation-scene-enter-from,
.presentation-scene-leave-to {
  opacity: 0;
  transform: scale(1.01);
}

.audio-popover-enter-active,
.audio-popover-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.audio-popover-enter-from,
.audio-popover-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
</style>
