import { computed, onBeforeUnmount, ref } from 'vue'
import { INTRO_AUDIO_PREFERENCE_KEYS } from '@/data/introAudio'
import { removeValue } from '@/services/storage'

function hasSpeechSupport() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window
  )
}

export function useNarration(options = {}) {
  const narrationEnabled = ref(false)
  const isSpeaking = ref(false)
  const isPaused = ref(false)
  const speechSupported = computed(() => hasSpeechSupport())
  const defaultRate = options.rate ?? 0.97
  const defaultPitch = options.pitch ?? 1.02
  const defaultVolume = options.volume ?? 0.92

  let activeUtterance = null
  let availableVoices = []
  let narrationCallbacks = {}
  let activeSpeechToken = 0
  let activeNarrationText = ''
  let activeNarrationOptions = {}
  let pausedNarrationText = ''
  let estimatedCharIndex = 0
  let narrationStartedAt = 0

  function persistPreference(value) {
    if (!value) {
      removeValue(INTRO_AUDIO_PREFERENCE_KEYS.narration)
    }
  }

  function syncVoices() {
    if (!speechSupported.value) {
      return []
    }

    availableVoices = window.speechSynthesis.getVoices() || []
    return availableVoices
  }

  function pickVoice(preferredName = '') {
    const voices = syncVoices()

    if (!voices.length) {
      return null
    }

    const exactMatch = voices.find((voice) => voice.name === preferredName)

    if (exactMatch) {
      return exactMatch
    }

    return (
      voices.find((voice) => /^en/i.test(voice.lang) && /female|samantha|aria|zira/i.test(voice.name)) ||
      voices.find((voice) => /^en/i.test(voice.lang)) ||
      voices[0]
    )
  }

  function clearNarrationState() {
    activeUtterance = null
    narrationCallbacks = {}
    isSpeaking.value = false
    isPaused.value = false
    narrationStartedAt = 0
  }

  function stopSpeaking(reason = 'stop') {
    if (!speechSupported.value) {
      return false
    }

    const hadActiveNarration = Boolean(
      activeUtterance || window.speechSynthesis?.speaking || window.speechSynthesis?.pending
    )
    const callbacks = narrationCallbacks

    activeSpeechToken += 1
    window.speechSynthesis.cancel()
    clearNarrationState()

    if (hadActiveNarration && reason === 'stop') {
      callbacks.onStop?.()
    }

    return hadActiveNarration
  }

  function pauseSpeaking() {
    if (!speechSupported.value || !isSpeaking.value || isPaused.value) {
      return false
    }

    const charsPerSecond = 14 * (activeUtterance?.rate || defaultRate)
    const elapsedSeconds = narrationStartedAt ? (performance.now() - narrationStartedAt) / 1000 : 0
    const projectedCharIndex = Math.floor(elapsedSeconds * charsPerSecond)

    estimatedCharIndex = Math.min(
      activeNarrationText.length,
      Math.max(estimatedCharIndex, projectedCharIndex)
    )
    pausedNarrationText = activeNarrationText.slice(estimatedCharIndex).trimStart()

    const callbacks = narrationCallbacks
    activeSpeechToken += 1
    window.speechSynthesis.cancel()
    isSpeaking.value = false
    isPaused.value = true
    activeUtterance = null
    callbacks.onPause?.({
      charIndex: estimatedCharIndex,
      remainingText: pausedNarrationText
    })
    return true
  }

  function resumeSpeaking() {
    if (!speechSupported.value || !isPaused.value) {
      return false
    }

    if (!pausedNarrationText) {
      isPaused.value = false
      return false
    }

    const resumed = speak(pausedNarrationText, {
      ...activeNarrationOptions,
      onStart: () => {
        activeNarrationOptions.onResume?.({
          charIndex: estimatedCharIndex
        })
      }
    })

    if (resumed) {
      isPaused.value = false
    }

    return resumed
  }

  function togglePauseSpeaking() {
    return isPaused.value ? resumeSpeaking() : pauseSpeaking()
  }

  function setNarrationEnabled(value) {
    narrationEnabled.value = Boolean(value)
    persistPreference(narrationEnabled.value)

    if (!narrationEnabled.value) {
      stopSpeaking()
    }

    return narrationEnabled.value
  }

  function toggleNarration() {
    return setNarrationEnabled(!narrationEnabled.value)
  }

  function speak(text, optionsOverride = {}) {
    const cleanText = String(text || '').trim()

    if (!cleanText || !speechSupported.value || !narrationEnabled.value) {
      return false
    }

    stopSpeaking('replace')
    syncVoices()

    activeSpeechToken += 1
    const speechToken = activeSpeechToken
    activeNarrationText = cleanText
    activeNarrationOptions = optionsOverride
    pausedNarrationText = ''
    estimatedCharIndex = 0
    narrationCallbacks = {
      onStart: optionsOverride.onStart,
      onBoundary: optionsOverride.onBoundary,
      onPause: optionsOverride.onPause,
      onResume: optionsOverride.onResume,
      onEnd: optionsOverride.onEnd,
      onStop: optionsOverride.onStop,
      onError: optionsOverride.onError
    }

    const utterance = new SpeechSynthesisUtterance(cleanText)
    const voice = pickVoice(optionsOverride.voiceName)

    utterance.rate = optionsOverride.rate ?? defaultRate
    utterance.pitch = optionsOverride.pitch ?? defaultPitch
    utterance.volume = optionsOverride.volume ?? defaultVolume

    if (voice) {
      utterance.voice = voice
      utterance.lang = voice.lang
    } else {
      utterance.lang = optionsOverride.lang || 'en-US'
    }

    utterance.onstart = () => {
      if (speechToken !== activeSpeechToken) {
        return
      }

      isSpeaking.value = true
      isPaused.value = false
      narrationStartedAt = performance.now()
      narrationCallbacks.onStart?.()
    }

    utterance.onboundary = (event) => {
      if (speechToken !== activeSpeechToken) {
        return
      }

      estimatedCharIndex = Math.max(estimatedCharIndex, event?.charIndex ?? 0)
      narrationCallbacks.onBoundary?.(event)
    }

    utterance.onpause = () => {
      if (speechToken !== activeSpeechToken) {
        return
      }
    }

    utterance.onresume = () => {
      if (speechToken !== activeSpeechToken) {
        return
      }
    }

    utterance.onend = () => {
      if (speechToken !== activeSpeechToken) {
        return
      }

      const callbacks = narrationCallbacks
      activeNarrationText = ''
      pausedNarrationText = ''
      estimatedCharIndex = 0
      clearNarrationState()
      callbacks.onEnd?.()
    }

    utterance.onerror = (event) => {
      if (speechToken !== activeSpeechToken) {
        return
      }

      const callbacks = narrationCallbacks
      activeNarrationText = ''
      pausedNarrationText = ''
      estimatedCharIndex = 0
      clearNarrationState()
      callbacks.onError?.(event)
    }

    utterance.onmark = (event) => {
      if (speechToken !== activeSpeechToken) {
        return
      }

      narrationCallbacks.onBoundary?.(event)
    }

    activeUtterance = utterance
    isPaused.value = false
    window.speechSynthesis.speak(utterance)
    return true
  }

  if (hasSpeechSupport()) {
    syncVoices()
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices)
  }

  onBeforeUnmount(() => {
    stopSpeaking('cleanup')
    activeNarrationText = ''
    pausedNarrationText = ''
    window.speechSynthesis?.removeEventListener?.('voiceschanged', syncVoices)
  })

  return {
    narrationEnabled,
    speechSupported,
    isSpeaking,
    isPaused,
    speak,
    pauseSpeaking,
    resumeSpeaking,
    togglePauseSpeaking,
    stopSpeaking,
    toggleNarration,
    setNarrationEnabled
  }
}
