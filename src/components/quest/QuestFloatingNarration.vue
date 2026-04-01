<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useNarration } from '@/composables/useNarration'

const props = defineProps({
  contentRef: {
    type: Object,
    default: null
  },
  pageTitle: {
    type: String,
    default: 'Narration'
  }
})

/** Shared with parent via v-model:panel-open so the teleported Read control and in-page panel use one ref. */
const panelOpen = defineModel('panelOpen', { default: false })

const BLOCK_TAGS = {
  ADDRESS: true,
  ARTICLE: true,
  ASIDE: true,
  BLOCKQUOTE: true,
  BUTTON: true,
  DD: true,
  DIV: true,
  DT: true,
  FIELDSET: true,
  FIGCAPTION: true,
  FOOTER: true,
  FORM: true,
  H1: true,
  H2: true,
  H3: true,
  H4: true,
  H5: true,
  H6: true,
  HEADER: true,
  LABEL: true,
  LEGEND: true,
  LI: true,
  MAIN: true,
  NAV: true,
  OL: true,
  P: true,
  SECTION: true,
  SUMMARY: true,
  TD: true,
  TH: true,
  UL: true
}

const isPreparing = ref(false)
const transcript = ref('')
const tokens = ref([])
const activeTokenIndex = ref(-1)
const highlightRects = ref([])

const {
  speechSupported,
  isSpeaking,
  isPaused,
  speak,
  pauseSpeaking,
  resumeSpeaking,
  stopSpeaking,
  setNarrationEnabled
} = useNarration()

let refreshRafId = 0

const statusLabel = computed(() => {
  if (!speechSupported.value) {
    return 'Unavailable'
  }

  if (isPreparing.value) {
    return 'Loading'
  }

  if (isPaused.value) {
    return 'Paused'
  }

  if (isSpeaking.value) {
    return 'Reading'
  }

  return transcript.value ? 'Ready' : 'Idle'
})

const triggerLabel = computed(() => {
  if (isSpeaking.value) {
    return 'Reading'
  }

  if (isPaused.value) {
    return 'Paused'
  }

  return 'Read'
})

function resolveContentElement() {
  if (props.contentRef && props.contentRef.value instanceof HTMLElement) {
    return props.contentRef.value
  }

  return props.contentRef instanceof HTMLElement ? props.contentRef : null
}

function isIgnoredElement(element) {
  return Boolean(
    element?.closest?.(
      '[data-narration-ignore="true"], script, style, noscript, svg, canvas, audio, video'
    )
  )
}

function isVisibleElement(element) {
  if (!(element instanceof HTMLElement) || isIgnoredElement(element)) {
    return false
  }

  let current = element

  while (current && current !== document.body) {
    if (current.hidden || current.getAttribute('aria-hidden') === 'true') {
      return false
    }

    const style = window.getComputedStyle(current)

    if (style.display === 'none' || style.visibility === 'hidden') {
      return false
    }

    current = current.parentElement
  }

  const rect = element.getBoundingClientRect()
  return rect.width > 0 || rect.height > 0
}

function resolveNarrationRoot(container) {
  if (!container) {
    return null
  }

  const openDialog = Array.from(container.querySelectorAll('[role="dialog"][aria-modal="true"]'))
    .reverse()
    .find((dialog) => isVisibleElement(dialog))

  return openDialog || container
}

function findNarrationBlock(element, root) {
  let current = element

  while (current && current !== root) {
    if (current instanceof HTMLElement && BLOCK_TAGS[current.tagName]) {
      return current
    }

    current = current.parentElement
  }

  return element instanceof HTMLElement ? element : root
}

function collectNarrationTokens(root) {
  if (!root) {
    return {
      transcriptText: '',
      transcriptTokens: []
    }
  }

  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const parent = node.parentElement
        const text = String(node.nodeValue || '')

        if (!parent || !/\S/.test(text) || !isVisibleElement(parent)) {
          return NodeFilter.FILTER_REJECT
        }

        return NodeFilter.FILTER_ACCEPT
      }
    }
  )

  const transcriptTokens = []
  let transcriptText = ''
  let previousBlock = null
  let textNode = walker.nextNode()

  while (textNode) {
    const parent = textNode.parentElement
    const blockElement = findNarrationBlock(parent, root)
    const text = String(textNode.nodeValue || '')
    const words = Array.from(text.matchAll(/\S+/g))

    words.forEach((wordMatch, index) => {
      if (transcriptText) {
        const blockChanged = previousBlock && previousBlock !== blockElement

        if (blockChanged && !/[.!?;:]$/.test(transcriptText)) {
          transcriptText += '.'
        }

        if (!/\s$/.test(transcriptText)) {
          transcriptText += ' '
        }
      }

      const word = wordMatch[0]
      const transcriptStart = transcriptText.length
      transcriptText += word

      transcriptTokens.push({
        id: `${transcriptStart}-${index}-${word}`,
        word,
        node: textNode,
        startOffset: wordMatch.index || 0,
        endOffset: (wordMatch.index || 0) + word.length,
        transcriptStart,
        transcriptEnd: transcriptText.length,
        anchorElement: blockElement || parent
      })

      previousBlock = blockElement
    })

    textNode = walker.nextNode()
  }

  return {
    transcriptText,
    transcriptTokens
  }
}

function findTokenIndex(charIndex = 0) {
  const currentTokens = tokens.value

  if (!currentTokens.length) {
    return -1
  }

  let low = 0
  let high = currentTokens.length - 1

  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    const token = currentTokens[middle]

    if (charIndex < token.transcriptStart) {
      high = middle - 1
      continue
    }

    if (charIndex >= token.transcriptEnd) {
      low = middle + 1
      continue
    }

    return middle
  }

  return Math.max(0, Math.min(currentTokens.length - 1, high))
}

function buildTokenRects(token) {
  if (!token?.node?.isConnected) {
    return []
  }

  const range = document.createRange()
  range.setStart(token.node, token.startOffset)
  range.setEnd(token.node, token.endOffset)

  const rects = Array.from(range.getClientRects())
    .filter((rect) => rect.width > 0 && rect.height > 0)
    .map((rect, index) => ({
      id: `${token.id}-${index}`,
      top: rect.top - 2,
      left: rect.left - 4,
      width: rect.width + 8,
      height: rect.height + 4,
      rawTop: rect.top,
      rawBottom: rect.bottom
    }))

  return rects
}

function getScrollParent(element) {
  let current = element instanceof HTMLElement ? element : element?.parentElement

  while (current && current !== document.body) {
    const style = window.getComputedStyle(current)
    const canScroll =
      /(auto|scroll)/.test(style.overflowY) && current.scrollHeight > current.clientHeight + 4

    if (canScroll) {
      return current
    }

    current = current.parentElement
  }

  return window
}

function keepTokenVisible(token, rects) {
  if (!token || !rects.length || isPaused.value) {
    return
  }

  const firstRect = rects[0]
  const scrollParent = getScrollParent(token.anchorElement)

  if (scrollParent === window) {
    const safeTop = window.innerHeight * 0.18
    const safeBottom = window.innerHeight * 0.72

    if (firstRect.rawTop >= safeTop && firstRect.rawBottom <= safeBottom) {
      return
    }

    const targetTop = window.scrollY + firstRect.rawTop - window.innerHeight * 0.28

    window.scrollTo({
      top: Math.max(targetTop, 0),
      behavior: 'smooth'
    })
    return
  }

  const parentRect = scrollParent.getBoundingClientRect()
  const safeTop = parentRect.top + scrollParent.clientHeight * 0.18
  const safeBottom = parentRect.top + scrollParent.clientHeight * 0.72

  if (firstRect.rawTop >= safeTop && firstRect.rawBottom <= safeBottom) {
    return
  }

  const targetTop =
    scrollParent.scrollTop + (firstRect.rawTop - parentRect.top) - scrollParent.clientHeight * 0.28

  scrollParent.scrollTo({
    top: Math.max(targetTop, 0),
    behavior: 'smooth'
  })
}

function clearHighlight() {
  activeTokenIndex.value = -1
  highlightRects.value = []
}

function syncActiveToken(index, shouldScroll = true) {
  const token = tokens.value[index]

  if (!token) {
    clearHighlight()
    return
  }

  const rects = buildTokenRects(token)

  activeTokenIndex.value = index
  highlightRects.value = rects

  if (shouldScroll) {
    keepTokenVisible(token, rects)
  }
}

function queueHighlightRefresh() {
  if (refreshRafId || activeTokenIndex.value < 0) {
    return
  }

  refreshRafId = window.requestAnimationFrame(() => {
    refreshRafId = 0
    syncActiveToken(activeTokenIndex.value, false)
  })
}

async function prepareNarration() {
  isPreparing.value = true

  try {
    await nextTick()

    const container = resolveContentElement()
    const root = resolveNarrationRoot(container)
    const { transcriptText, transcriptTokens } = collectNarrationTokens(root)

    transcript.value = transcriptText
    tokens.value = transcriptTokens
    clearHighlight()

    return Boolean(transcriptText && transcriptTokens.length)
  } finally {
    isPreparing.value = false
  }
}

async function startNarration() {
  panelOpen.value = true

  if (!speechSupported.value) {
    return
  }

  const ready = await prepareNarration()

  if (!ready) {
    return
  }

  setNarrationEnabled(true)

  speak(transcript.value, {
    onStart: () => {
      syncActiveToken(0)
    },
    onBoundary: (event) => {
      syncActiveToken(findTokenIndex(event?.charIndex ?? 0))
    },
    onPause: (event) => {
      syncActiveToken(findTokenIndex(event?.charIndex ?? 0), false)
    },
    onResume: (event) => {
      syncActiveToken(findTokenIndex(event?.charIndex ?? 0))
    },
    onEnd: () => {
      clearHighlight()
    },
    onStop: () => {
      clearHighlight()
    },
    onError: () => {
      clearHighlight()
    }
  })
}

function handlePause() {
  pauseSpeaking()
}

function handleResume() {
  resumeSpeaking()
}

function handleStop() {
  stopSpeaking('stop')
  clearHighlight()
}

async function handleReplay() {
  handleStop()
  await startNarration()
}

/** Single handler for the Read toggle (teleported button + any caller). Same `panelOpen` ref as `v-if` panel. */
function toggleReadPanel() {
  panelOpen.value = !panelOpen.value
}

onMounted(() => {
  setNarrationEnabled(true)
  window.addEventListener('scroll', queueHighlightRefresh, true)
  window.addEventListener('resize', queueHighlightRefresh)
})

onBeforeUnmount(() => {
  handleStop()

  if (refreshRafId) {
    window.cancelAnimationFrame(refreshRafId)
  }

  window.removeEventListener('scroll', queueHighlightRefresh, true)
  window.removeEventListener('resize', queueHighlightRefresh)
})
</script>

<template>
  <!-- In-page anchor: word highlights only (zero layout footprint). -->
  <div class="quest-floating-narration quest-floating-narration--anchor" data-narration-ignore="true">
    <div class="quest-floating-narration__highlight-layer" aria-hidden="true">
      <span
        v-for="rect in highlightRects"
        :key="rect.id"
        class="quest-floating-narration__highlight"
        :style="{
          top: `${rect.top}px`,
          left: `${rect.left}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`
        }"
      />
    </div>
  </div>

  <!-- Sticky Read FAB + narration controls live together in the bottom-right dock (see App.vue). -->
  <Teleport to="#teleport-target-quest-read-root">
    <div class="quest-floating-narration__dock">
      <Transition name="quest-floating-narration-panel">
        <section
          v-if="panelOpen"
          id="quest-narration-panel"
          class="quest-floating-narration__panel"
          data-narration-ignore="true"
          role="region"
          :aria-label="pageTitle + ' narration'"
        >
          <div class="quest-floating-narration__panel-head">
            <div class="quest-floating-narration__title-stack">
              <strong>{{ pageTitle }}</strong>
            </div>
            <div class="quest-floating-narration__panel-head-actions">
              <span class="quest-floating-narration__status">{{ statusLabel }}</span>
              <button
                type="button"
                class="quest-floating-narration__close"
                aria-label="Close narration panel"
                @click="toggleReadPanel"
              >
                ×
              </button>
            </div>
          </div>

          <div class="quest-floating-narration__controls">
            <button class="button button-primary" type="button" :disabled="isSpeaking || isPaused || isPreparing || !speechSupported" @click="startNarration">
              Play
            </button>
            <button class="button button-secondary" type="button" :disabled="!isSpeaking" @click="handlePause">
              Pause
            </button>
            <button class="button button-secondary" type="button" :disabled="!isPaused" @click="handleResume">
              Resume
            </button>
            <button class="button button-ghost" type="button" :disabled="!isSpeaking && !isPaused" @click="handleStop">
              Stop
            </button>
            <button class="button button-ghost" type="button" :disabled="isPreparing || !speechSupported" @click="handleReplay">
              Replay
            </button>
          </div>

          <p v-if="!speechSupported" class="quest-floating-narration__note">
            Voice playback is unavailable in this browser.
          </p>
        </section>
      </Transition>

      <button
        class="quest-floating-narration__trigger quest-floating-narration__trigger--dock"
        type="button"
        data-narration-ignore="true"
        :aria-expanded="panelOpen"
        :aria-controls="panelOpen ? 'quest-narration-panel' : undefined"
        aria-label="Read along: open or close narration controls"
        @click="toggleReadPanel"
      >
        <span class="quest-floating-narration__trigger-dot"></span>
        <span>{{ triggerLabel }}</span>
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
/* Zero footprint in page flow — highlights use fixed positioning. */
.quest-floating-narration--anchor {
  width: 0;
  height: 0;
  margin: 0;
  padding: 0;
  overflow: visible;
  pointer-events: none;
}

.quest-floating-narration__highlight-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.quest-floating-narration__highlight {
  position: fixed;
  border-radius: 0.5rem;
  background: rgba(242, 211, 136, 0.4);
  box-shadow:
    inset 0 0 0 1px rgba(135, 76, 98, 0.18),
    0 6px 14px rgba(135, 76, 98, 0.12);
}

/* Bottom-right dock: panel stacks above the Read button (both teleported to App.vue). */
.quest-floating-narration__dock {
  position: fixed;
  right: max(1rem, env(safe-area-inset-right));
  bottom: max(1rem, calc(env(safe-area-inset-bottom) + 0.75rem));
  z-index: 64;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.65rem;
  max-width: min(28rem, calc(100vw - 2rem));
  pointer-events: none;
}

.quest-floating-narration__dock > * {
  pointer-events: auto;
}

.quest-floating-narration__panel {
  width: min(28rem, calc(100vw - 2rem));
  max-height: min(52vh, 22rem);
  overflow: auto;
  display: grid;
  gap: 0.9rem;
  padding: 1rem;
  border: 1px solid rgba(135, 76, 98, 0.14);
  border-radius: var(--radius-lg, 1rem);
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 34%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(247, 251, 250, 0.9)),
    rgba(255, 255, 255, 0.88);
  box-shadow:
    0 6px 18px rgba(44, 32, 37, 0.1),
    0 2px 8px rgba(89, 122, 116, 0.06);
  backdrop-filter: blur(14px) saturate(130%);
  -webkit-backdrop-filter: blur(14px) saturate(130%);
}

.quest-floating-narration__panel-head {
  display: flex;
  align-items: start;
  justify-content: space-between;
  gap: 0.75rem;
}

.quest-floating-narration__panel-head-actions {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-shrink: 0;
}

.quest-floating-narration__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  margin: 0;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: rgba(135, 76, 98, 0.08);
  color: var(--color-primary);
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  transition: background 0.15s ease;
}

.quest-floating-narration__close:hover {
  background: rgba(135, 76, 98, 0.14);
}

.quest-floating-narration__title-stack {
  display: grid;
  gap: 0.2rem;
  min-width: 0;
}

.quest-floating-narration__title-stack strong {
  color: var(--color-primary);
  line-height: 1.35;
}

.quest-floating-narration__status {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0.35rem 0.8rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(135, 76, 98, 0.1);
  color: var(--color-primary);
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.quest-floating-narration__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.quest-floating-narration__controls .button {
  min-height: 40px;
  padding-inline: 0.95rem;
}

.quest-floating-narration__note {
  margin: 0;
  color: var(--color-text-soft);
  line-height: 1.5;
}

.quest-floating-narration__trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-height: 3.35rem;
  padding: 0.85rem 1.05rem;
  border: 1px solid rgba(135, 76, 98, 0.14);
  border-radius: 999px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(247, 251, 250, 0.88)),
    rgba(255, 255, 255, 0.88);
  box-shadow: 0 4px 14px rgba(44, 32, 37, 0.08);
  color: var(--color-primary);
  font-weight: 900;
  letter-spacing: 0.02em;
}

/* Read trigger sits inside fixed dock (no second fixed layer). */
.quest-floating-narration__trigger--dock {
  flex-shrink: 0;
  touch-action: manipulation;
  box-shadow:
    0 4px 14px rgba(44, 32, 37, 0.1),
    0 2px 6px rgba(89, 122, 116, 0.06);
}

.quest-floating-narration__trigger-dot {
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(135, 76, 98, 0.96), rgba(242, 211, 136, 0.9));
  box-shadow: 0 0 0 6px rgba(242, 211, 136, 0.14);
}

.quest-floating-narration-panel-enter-active,
.quest-floating-narration-panel-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.quest-floating-narration-panel-enter-from,
.quest-floating-narration-panel-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.98);
}

@media (max-width: 760px) {
  .quest-floating-narration__dock {
    right: max(0.75rem, env(safe-area-inset-right));
    bottom: max(0.75rem, calc(env(safe-area-inset-bottom) + 0.5rem));
  }

  .quest-floating-narration__panel {
    width: 100%;
    max-height: min(48vh, 20rem);
  }
}

@media (max-width: 540px) {
  .quest-floating-narration__controls .button {
    flex: 1 1 calc(50% - 0.3rem);
  }

  .quest-floating-narration__trigger--dock {
    min-height: 3rem;
    padding: 0.75rem 0.95rem;
    max-width: calc(100vw - 1.5rem);
  }
}
</style>
