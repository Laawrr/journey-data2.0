import { computed, onBeforeUnmount, ref } from 'vue'
import { INTRO_AUDIO_PREFERENCE_KEYS } from '@/data/introAudio'
import { removeValue } from '@/services/storage'

export function normalizeNarrationText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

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
  let activeCharIndex = 0
  let suppressPauseEvent = false
  let suppressResumeEvent = false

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
    activeNarrationText = ''
    activeCharIndex = 0
    suppressPauseEvent = false
    suppressResumeEvent = false
  }

  function stopSpeaking(reason = 'stop') {
    if (!speechSupported.value) {
      return false
    }

    const hadActiveNarration = Boolean(
      activeUtterance ||
        isPaused.value ||
        window.speechSynthesis?.speaking ||
        window.speechSynthesis?.pending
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

    const callbacks = narrationCallbacks
    suppressPauseEvent = true
    window.speechSynthesis.pause()
    isSpeaking.value = false
    isPaused.value = true
    callbacks.onPause?.({
      charIndex: activeCharIndex,
      remainingText: activeNarrationText.slice(activeCharIndex)
    })
    return true
  }

  function resumeSpeaking() {
    if (!speechSupported.value || !isPaused.value || !activeUtterance) {
      return false
    }

    suppressResumeEvent = true
    window.speechSynthesis.resume()
    isSpeaking.value = true
    isPaused.value = false
    narrationCallbacks.onResume?.({
      charIndex: activeCharIndex
    })
    return true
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
    const cleanText = normalizeNarrationText(text)

    if (!cleanText || !speechSupported.value || !narrationEnabled.value) {
      return false
    }

    stopSpeaking('replace')
    syncVoices()

    activeSpeechToken += 1
    const speechToken = activeSpeechToken
    activeNarrationText = cleanText
    activeCharIndex = 0
    suppressPauseEvent = false
    suppressResumeEvent = false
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
      activeCharIndex = 0
      narrationCallbacks.onStart?.({
        charIndex: 0
      })
    }

    utterance.onboundary = (event) => {
      if (speechToken !== activeSpeechToken) {
        return
      }

      activeCharIndex = Math.max(activeCharIndex, event?.charIndex ?? 0)
      narrationCallbacks.onBoundary?.(event)
    }

    utterance.onpause = (event) => {
      if (speechToken !== activeSpeechToken) {
        return
      }

      isSpeaking.value = false
      isPaused.value = true

      if (typeof event?.charIndex === 'number') {
        activeCharIndex = Math.max(activeCharIndex, event.charIndex)
      }

      if (suppressPauseEvent) {
        suppressPauseEvent = false
        return
      }

      narrationCallbacks.onPause?.({
        charIndex: activeCharIndex,
        remainingText: activeNarrationText.slice(activeCharIndex)
      })
    }

    utterance.onresume = (event) => {
      if (speechToken !== activeSpeechToken) {
        return
      }

      isSpeaking.value = true
      isPaused.value = false

      if (typeof event?.charIndex === 'number') {
        activeCharIndex = Math.max(activeCharIndex, event.charIndex)
      }

      if (suppressResumeEvent) {
        suppressResumeEvent = false
        return
      }

      narrationCallbacks.onResume?.({
        charIndex: activeCharIndex
      })
    }

    utterance.onend = () => {
      if (speechToken !== activeSpeechToken) {
        return
      }

      const callbacks = narrationCallbacks
      const completedCharIndex = activeNarrationText.length
      clearNarrationState()
      callbacks.onEnd?.({
        charIndex: completedCharIndex
      })
    }

    utterance.onerror = (event) => {
      if (speechToken !== activeSpeechToken) {
        return
      }

      const callbacks = narrationCallbacks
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
