import { computed, onBeforeUnmount, ref } from 'vue'
import { INTRO_AUDIO_LIBRARY, INTRO_AUDIO_PREFERENCE_KEYS } from '@/data/introAudio'
import { getJson, setJson } from '@/services/storage'

function getStoredPreference(key, fallback = true) {
  const value = getJson(key, fallback)
  return typeof value === 'boolean' ? value : fallback
}

function getAudioContextClass() {
  if (typeof window === 'undefined') {
    return null
  }

  return window.AudioContext || window.webkitAudioContext || null
}

function createHtmlAudio(src, options = {}) {
  if (!src || typeof Audio === 'undefined') {
    return null
  }

  const audio = new Audio(src)
  audio.loop = Boolean(options.loop)
  audio.preload = 'auto'
  audio.volume = options.volume ?? 0.2
  return audio
}

const MUSIC_LEVELS = {
  soft: 0.18,
  lift: 0.26
}

function buildMusicPhrase(level = 'soft') {
  if (level === 'lift') {
    return [
      { frequency: 523.25, duration: 0.65, delay: 0, volume: 0.028, type: 'triangle' },
      { frequency: 659.25, duration: 0.6, delay: 0.72, volume: 0.024, type: 'triangle' },
      { frequency: 783.99, duration: 0.74, delay: 1.42, volume: 0.022, type: 'triangle' },
      { frequency: 698.46, duration: 0.68, delay: 2.3, volume: 0.024, type: 'triangle' },
      { frequency: 880, duration: 0.52, delay: 3.02, volume: 0.016, type: 'sine' }
    ]
  }

  return [
    { frequency: 392, duration: 0.72, delay: 0, volume: 0.024, type: 'triangle' },
    { frequency: 523.25, duration: 0.66, delay: 0.86, volume: 0.02, type: 'triangle' },
    { frequency: 659.25, duration: 0.78, delay: 1.7, volume: 0.018, type: 'triangle' },
    { frequency: 587.33, duration: 0.62, delay: 2.62, volume: 0.02, type: 'triangle' }
  ]
}

export function useAudioManager() {
  const musicEnabled = ref(getStoredPreference(INTRO_AUDIO_PREFERENCE_KEYS.music, true))
  const sfxEnabled = ref(getStoredPreference(INTRO_AUDIO_PREFERENCE_KEYS.sfx, true))
  const musicPlaying = ref(false)
  const autoplayBlocked = ref(false)
  const musicLevel = ref('soft')
  const activeMusicKey = ref('intro')

  const audioSupported = computed(() => Boolean(getAudioContextClass() || typeof Audio !== 'undefined'))
  const musicAvailable = computed(
    () => audioSupported.value && Boolean(INTRO_AUDIO_LIBRARY.music[activeMusicKey.value] || true)
  )

  let audioContext = null
  let masterGainNode = null
  let musicGainNode = null
  let sfxGainNode = null
  let musicElement = null
  let musicLoopTimer = 0
  let activeNodes = new Set()

  function persistPreference(key, value) {
    setJson(key, value)
  }

  function ensureContext() {
    const AudioContextClass = getAudioContextClass()

    if (!AudioContextClass) {
      return null
    }

    if (!audioContext) {
      audioContext = new AudioContextClass()
      masterGainNode = audioContext.createGain()
      musicGainNode = audioContext.createGain()
      sfxGainNode = audioContext.createGain()

      masterGainNode.gain.value = 0.92
      musicGainNode.gain.value = 0.001
      sfxGainNode.gain.value = 0.28

      musicGainNode.connect(masterGainNode)
      sfxGainNode.connect(masterGainNode)
      masterGainNode.connect(audioContext.destination)
    }

    return audioContext
  }

  function stopActiveNodes() {
    activeNodes.forEach((node) => {
      try {
        node.stop()
      } catch (error) {
        // Ignore nodes that already ended.
      }
    })

    activeNodes = new Set()
  }

  function setGainValue(node, value) {
    if (!node || !audioContext) {
      return
    }

    node.gain.cancelScheduledValues(audioContext.currentTime)
    node.gain.linearRampToValueAtTime(Math.max(value, 0.0001), audioContext.currentTime + 0.08)
  }

  function applyLevels() {
    if (!audioContext) {
      return
    }

    const nextMusicLevel = musicEnabled.value && musicPlaying.value ? MUSIC_LEVELS[musicLevel.value] || MUSIC_LEVELS.soft : 0.0001
    const nextSfxLevel = sfxEnabled.value ? 0.32 : 0.0001

    setGainValue(musicGainNode, nextMusicLevel)
    setGainValue(sfxGainNode, nextSfxLevel)

    if (musicElement) {
      musicElement.volume = musicEnabled.value && musicPlaying.value ? INTRO_AUDIO_LIBRARY.music.intro.volume : 0
    }
  }

  async function resumeAudioContext() {
    const context = ensureContext()

    if (!context) {
      return false
    }

    if (context.state === 'running') {
      autoplayBlocked.value = false
      return true
    }

    try {
      await context.resume()
    } catch (error) {
      autoplayBlocked.value = true
      return false
    }

    autoplayBlocked.value = context.state !== 'running'
    return context.state === 'running'
  }

  function playTone(
    frequency,
    duration,
    {
      delay = 0,
      volume = 0.02,
      type = 'sine',
      group = 'sfx',
      filterFrequency = 1600,
      attack = 0.02,
      release = 0.24,
      slideTo = 0
    } = {}
  ) {
    const context = ensureContext()

    if (!context || context.state !== 'running') {
      return false
    }

    const oscillator = context.createOscillator()
    const gainNode = context.createGain()
    const filterNode = context.createBiquadFilter()
    const outputNode = group === 'music' ? musicGainNode : sfxGainNode
    const startTime = context.currentTime + delay
    const stopTime = startTime + duration + release + 0.05

    filterNode.type = 'lowpass'
    filterNode.frequency.value = filterFrequency
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, startTime)

    if (slideTo && slideTo > 0) {
      oscillator.frequency.exponentialRampToValueAtTime(slideTo, startTime + duration)
    }

    gainNode.gain.setValueAtTime(0.0001, startTime)
    gainNode.gain.linearRampToValueAtTime(volume, startTime + attack)
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + release)

    oscillator.connect(filterNode)
    filterNode.connect(gainNode)
    gainNode.connect(outputNode)

    oscillator.start(startTime)
    oscillator.stop(stopTime)
    activeNodes.add(oscillator)

    oscillator.onended = () => {
      activeNodes.delete(oscillator)
      oscillator.disconnect()
      filterNode.disconnect()
      gainNode.disconnect()
    }

    return true
  }

  function scheduleAmbientPhrase(level = musicLevel.value) {
    const context = ensureContext()

    if (!context || context.state !== 'running') {
      return
    }

    playTone(261.63, 3.6, {
      delay: 0,
      volume: 0.009,
      type: 'sine',
      group: 'music',
      filterFrequency: 900
    })

    buildMusicPhrase(level).forEach((note) => {
      playTone(note.frequency, note.duration, {
        ...note,
        group: 'music',
        filterFrequency: 1800
      })
    })
  }

  function startSynthMusicLoop() {
    if (musicLoopTimer) {
      return
    }

    scheduleAmbientPhrase(musicLevel.value)
    musicLoopTimer = window.setInterval(() => {
      scheduleAmbientPhrase(musicLevel.value)
    }, 4300)
  }

  function stopSynthMusicLoop() {
    if (musicLoopTimer) {
      window.clearInterval(musicLoopTimer)
      musicLoopTimer = 0
    }

    stopActiveNodes()
  }

  function playFallbackSfx(name) {
    switch (name) {
      case 'next':
        playTone(680, 0.14, { volume: 0.024, type: 'triangle', slideTo: 460, filterFrequency: 2400 })
        playTone(420, 0.18, { delay: 0.04, volume: 0.015, type: 'sine', slideTo: 300, filterFrequency: 1600 })
        break
      case 'reveal':
        playTone(587.33, 0.16, { volume: 0.024, type: 'triangle', filterFrequency: 2200 })
        playTone(783.99, 0.22, { delay: 0.08, volume: 0.018, type: 'triangle', filterFrequency: 2400 })
        playTone(987.77, 0.28, { delay: 0.16, volume: 0.014, type: 'sine', filterFrequency: 2600 })
        break
      case 'guardian':
        playTone(523.25, 0.18, { volume: 0.018, type: 'triangle', filterFrequency: 2000 })
        playTone(659.25, 0.18, { delay: 0.12, volume: 0.02, type: 'triangle', filterFrequency: 2200 })
        playTone(783.99, 0.22, { delay: 0.24, volume: 0.022, type: 'sine', filterFrequency: 2400 })
        break
      case 'start':
        playTone(523.25, 0.2, { volume: 0.024, type: 'triangle', filterFrequency: 2200 })
        playTone(783.99, 0.24, { delay: 0.1, volume: 0.022, type: 'triangle', filterFrequency: 2400 })
        playTone(1046.5, 0.32, { delay: 0.2, volume: 0.018, type: 'sine', filterFrequency: 2600 })
        break
      case 'achievement':
        playTone(659.25, 0.16, { volume: 0.022, type: 'triangle', filterFrequency: 2200 })
        playTone(783.99, 0.2, { delay: 0.08, volume: 0.02, type: 'triangle', filterFrequency: 2400 })
        playTone(987.77, 0.32, { delay: 0.16, volume: 0.018, type: 'sine', filterFrequency: 2600 })
        break
      default:
        playTone(523.25, 0.18, { volume: 0.018, type: 'sine', filterFrequency: 2000 })
    }
  }

  async function playMusic(trackKey = 'intro', options = {}) {
    activeMusicKey.value = trackKey
    musicLevel.value = options.level || musicLevel.value

    if (!musicEnabled.value) {
      pauseMusic()
      return false
    }

    const track = INTRO_AUDIO_LIBRARY.music[trackKey]
    const contextRunning = await resumeAudioContext()

    if (!contextRunning && !track?.src) {
      autoplayBlocked.value = true
      return false
    }

    if (track?.src) {
      if (!musicElement) {
        musicElement = createHtmlAudio(track.src, track)
      }

      if (musicElement) {
        musicElement.loop = true
        musicElement.volume = track.volume

        try {
          await musicElement.play()
        } catch (error) {
          autoplayBlocked.value = true
          return false
        }
      }
    } else {
      startSynthMusicLoop()
    }

    musicPlaying.value = true
    autoplayBlocked.value = false
    applyLevels()
    return true
  }

  function pauseMusic() {
    if (musicElement) {
      musicElement.pause()
      musicElement.currentTime = 0
    }

    stopSynthMusicLoop()
    musicPlaying.value = false
    applyLevels()
  }

  function stopMusic() {
    pauseMusic()
  }

  async function unlockAudio() {
    const resumed = await resumeAudioContext()

    if (resumed && musicEnabled.value) {
      await playMusic(activeMusicKey.value, { level: musicLevel.value })
    }

    return resumed
  }

  async function playSfx(name) {
    if (!sfxEnabled.value) {
      return false
    }

    const effect = INTRO_AUDIO_LIBRARY.sfx[name]

    if (!effect) {
      return false
    }

    const contextRunning = await resumeAudioContext()

    if (!contextRunning && !effect.src) {
      autoplayBlocked.value = true
      return false
    }

    if (effect.src) {
      const sfxAudio = createHtmlAudio(effect.src, effect)

      if (!sfxAudio) {
        return false
      }

      try {
        await sfxAudio.play()
      } catch (error) {
        autoplayBlocked.value = true
        return false
      }

      return true
    }

    playFallbackSfx(name)
    return true
  }

  async function setMusicEnabled(value) {
    musicEnabled.value = Boolean(value)
    persistPreference(INTRO_AUDIO_PREFERENCE_KEYS.music, musicEnabled.value)

    if (musicEnabled.value) {
      await playMusic(activeMusicKey.value, { level: musicLevel.value })
    } else {
      pauseMusic()
    }

    applyLevels()
    return musicEnabled.value
  }

  function setSfxEnabled(value) {
    sfxEnabled.value = Boolean(value)
    persistPreference(INTRO_AUDIO_PREFERENCE_KEYS.sfx, sfxEnabled.value)
    applyLevels()
    return sfxEnabled.value
  }

  async function toggleMusic() {
    return setMusicEnabled(!musicEnabled.value)
  }

  function toggleSfx() {
    return setSfxEnabled(!sfxEnabled.value)
  }

  function setMusicIntensity(level = 'soft') {
    musicLevel.value = MUSIC_LEVELS[level] ? level : 'soft'
    applyLevels()
  }

  function disposeAudio() {
    stopMusic()

    if (musicElement) {
      musicElement.pause()
      musicElement.src = ''
      musicElement = null
    }

    if (audioContext && audioContext.state !== 'closed') {
      audioContext.close()
    }

    audioContext = null
    masterGainNode = null
    musicGainNode = null
    sfxGainNode = null
  }

  onBeforeUnmount(() => {
    disposeAudio()
  })

  return {
    audioSupported,
    autoplayBlocked,
    musicAvailable,
    musicEnabled,
    musicPlaying,
    sfxEnabled,
    musicLevel,
    playMusic,
    pauseMusic,
    stopMusic,
    playSfx,
    toggleMusic,
    toggleSfx,
    setMusicEnabled,
    setSfxEnabled,
    setMusicIntensity,
    unlockAudio
  }
}
