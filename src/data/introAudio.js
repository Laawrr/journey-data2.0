export const INTRO_AUDIO_PREFERENCE_KEYS = {
  music: 'numeria_music_enabled',
  sfx: 'numeria_sfx_enabled',
  narration: 'numeria_narration_enabled'
}

export const INTRO_AUDIO_LIBRARY = {
  music: {
    intro: {
      key: 'intro',
      label: 'bg-intro.mp3',
      src: '',
      loop: true,
      volume: 0.18,
      fallback: 'synth-ambient'
    }
  },
  sfx: {
    next: {
      key: 'next',
      label: 'sfx-next.mp3',
      src: '',
      volume: 0.28,
      fallback: 'page-turn'
    },
    reveal: {
      key: 'reveal',
      label: 'sfx-reveal.mp3',
      src: '',
      volume: 0.26,
      fallback: 'magic-chime'
    },
    guardian: {
      key: 'guardian',
      label: 'sfx-guardian.mp3',
      src: '',
      volume: 0.24,
      fallback: 'guardian-rise'
    },
    start: {
      key: 'start',
      label: 'sfx-start.mp3',
      src: '',
      volume: 0.3,
      fallback: 'quest-start'
    },
    achievement: {
      key: 'achievement',
      label: 'sfx-achievement.mp3',
      src: '',
      volume: 0.28,
      fallback: 'soft-success'
    }
  }
}
