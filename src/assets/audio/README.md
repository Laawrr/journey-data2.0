Intro audio placeholders

The intro currently works without bundled audio files.
If an audio file is missing, the app falls back to lightweight Web Audio tones for music and sound effects.

Recommended future files:
- `bg-intro.mp3`
- `sfx-next.mp3`
- `sfx-reveal.mp3`
- `sfx-guardian.mp3`
- `sfx-start.mp3`
- `sfx-achievement.mp3`

How to wire real files later:
1. Add your files to a stable location.
2. Update `src/data/introAudio.js`.
3. Set each `src` field to a real file URL or imported asset path.
4. Keep the fallback values so the intro still behaves safely if a file fails to load.

Beginner-friendly option:
- Put files in `public/audio/`.
- Point `src` to values like `/audio/bg-intro.mp3`.

Current behavior:
- Background music tries to start when allowed.
- If browser autoplay blocks audio, the intro waits for user interaction.
- Speech synthesis narration is optional and separate from music and sound effects.
