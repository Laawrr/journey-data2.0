<script setup>
defineProps({
  speaker: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  },
  avatarSrc: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    default: ''
  },
  tone: {
    type: String,
    default: 'default'
  },
  align: {
    type: String,
    default: 'left'
  },
  datasetLine: {
    type: String,
    default: ''
  }
})
</script>

<template>
  <article
    class="dialogue-box"
    :class="[
      `dialogue-box--${tone}`,
      `dialogue-box--${align || 'left'}`,
      { 'dialogue-box--has-dataset': Boolean(datasetLine) }
    ]"
  >
    <div class="dialogue-box__avatar-shell">
      <img v-if="avatarSrc" class="dialogue-box__avatar" :src="avatarSrc" :alt="speaker" />
    </div>

    <div class="dialogue-box__body">
      <div class="dialogue-box__heading">
        <header>{{ speaker }}</header>
        <span v-if="role" class="dialogue-box__role">{{ role }}</span>
      </div>
      <p class="dialogue-box__text">{{ text }}</p>
      <p v-if="datasetLine" class="dialogue-box__dataset">{{ datasetLine }}</p>
    </div>
  </article>
</template>

<style scoped>
/*
  Dialogue sizing system:
  - Long horizontal bars: --dialogue-bubble-max caps readable line length (royal/maroon slightly wider than light tones).
  - Tight --dialogue-gap keeps avatar + bubble visually grouped.
*/
.dialogue-box {
  --dialogue-avatar: 4rem;
  --dialogue-gap: 0.36rem;
  --dialogue-bubble-max: 34rem;
  display: flex;
  align-items: flex-end;
  gap: var(--dialogue-gap);
  width: fit-content;
  max-width: min(calc(var(--dialogue-bubble-max) + var(--dialogue-avatar) + var(--dialogue-gap) + 0.35rem), 100%);
  box-sizing: border-box;
}

.dialogue-box--royal,
.dialogue-box--center {
  --dialogue-bubble-max: 38rem;
}

.dialogue-box--left {
  justify-self: start;
  align-self: flex-start;
}

.dialogue-box--left .dialogue-box__body {
  text-align: left;
}

.dialogue-box--right {
  flex-direction: row-reverse;
  justify-self: end;
  align-self: flex-end;
}

.dialogue-box--right .dialogue-box__body {
  text-align: right;
}

.dialogue-box--right .dialogue-box__heading {
  justify-content: flex-end;
}

.dialogue-box--center {
  flex-direction: column;
  align-items: center;
  text-align: center;
  justify-self: center;
  align-self: center;
}

.dialogue-box--center .dialogue-box__avatar-shell {
  margin-inline: auto;
}

.dialogue-box--center .dialogue-box__body {
  text-align: center;
  max-width: min(var(--dialogue-bubble-max), 100%);
}

.dialogue-box--center .dialogue-box__heading {
  justify-content: center;
}

.dialogue-box__avatar-shell {
  flex: 0 0 auto;
  width: var(--dialogue-avatar);
  height: var(--dialogue-avatar);
  display: grid;
  place-items: end center;
  padding: 0.2rem;
  border-radius: calc(var(--radius-lg) - 2px);
  overflow: hidden;
  border: 1px solid var(--dialogue-card-border, rgba(255, 255, 255, 0.44));
  background:
    radial-gradient(circle at top center, var(--dialogue-glow, rgba(242, 211, 136, 0.22)), transparent 64%),
    linear-gradient(
      180deg,
      var(--dialogue-card-top, rgba(255, 255, 255, 0.5)),
      var(--dialogue-card-bottom, rgba(247, 251, 250, 0.32))
    ),
    var(--dialogue-card-base, rgba(255, 255, 255, 0.16));
  box-shadow: 0 6px 16px rgba(89, 122, 116, 0.07);
  backdrop-filter: blur(14px) saturate(135%);
  -webkit-backdrop-filter: blur(14px) saturate(135%);
}

.dialogue-box__avatar {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.dialogue-box__body {
  flex: 0 1 auto;
  min-width: 0;
  max-width: min(var(--dialogue-bubble-max), calc(100vw - 5.5rem));
  overflow: hidden;
  display: grid;
  gap: 0.28rem;
  padding: 0.58rem 0.76rem;
  border-radius: calc(var(--radius-lg) - 2px);
  border: 1px solid var(--dialogue-card-border, rgba(255, 255, 255, 0.44));
  background:
    linear-gradient(
      180deg,
      var(--dialogue-card-top, rgba(255, 255, 255, 0.58)),
      var(--dialogue-card-bottom, rgba(247, 251, 250, 0.42))
    ),
    var(--dialogue-card-base, rgba(255, 255, 255, 0.16));
  box-shadow: 0 6px 16px rgba(89, 122, 116, 0.07);
  backdrop-filter: blur(15px) saturate(135%);
  -webkit-backdrop-filter: blur(15px) saturate(135%);
}

.dialogue-box--has-dataset .dialogue-box__body {
  gap: 0.4rem;
  padding: 0.72rem 0.82rem 0.78rem;
  min-height: 6.5rem;
}

.dialogue-box__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4rem 0.55rem;
  width: 100%;
}

.dialogue-box header {
  color: var(--color-primary);
  font-weight: 800;
  font-size: 0.94rem;
  line-height: 1.2;
}

.dialogue-box__role {
  display: inline-flex;
  align-items: center;
  padding: 0.18rem 0.48rem;
  border-radius: 999px;
  background: rgba(135, 76, 98, 0.08);
  color: var(--color-text-soft);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.055em;
  text-transform: uppercase;
  line-height: 1;
}

.dialogue-box__text {
  margin: 0;
  line-height: 1.52;
  font-size: clamp(0.9rem, 2vw, 0.95rem);
}

.dialogue-box__dataset {
  margin: 0;
  padding-top: 0.5rem;
  margin-top: 0.1rem;
  border-top: 1px solid rgba(135, 76, 98, 0.14);
  line-height: 1.5;
  font-size: clamp(0.84rem, 1.9vw, 0.92rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  color: var(--color-text, #2a2428);
}

.dialogue-box--royal .dialogue-box__dataset {
  border-top-color: rgba(255, 255, 255, 0.28);
  color: rgba(255, 248, 251, 0.96);
}

.dialogue-box--royal .dialogue-box__body {
  background:
    linear-gradient(180deg, rgba(135, 76, 98, 0.96), rgba(122, 67, 88, 0.9)),
    rgba(255, 255, 255, 0.2);
  color: #fff8fb;
}

.dialogue-box--royal header,
.dialogue-box--royal .dialogue-box__role {
  color: #fff8fb;
}

.dialogue-box--royal .dialogue-box__role {
  background: rgba(255, 255, 255, 0.16);
}

.dialogue-box--merchant .dialogue-box__body {
  background:
    linear-gradient(180deg, rgba(255, 249, 238, 0.96), rgba(250, 236, 219, 0.88)),
    rgba(255, 255, 255, 0.2);
}

.dialogue-box--team .dialogue-box__body {
  background:
    linear-gradient(180deg, rgba(222, 241, 238, 0.98), rgba(198, 229, 223, 0.9)),
    rgba(255, 255, 255, 0.2);
}

.dialogue-box--guardian .dialogue-box__body,
.dialogue-box--guide .dialogue-box__body {
  background:
    linear-gradient(180deg, rgba(246, 240, 251, 0.96), rgba(229, 242, 239, 0.88)),
    rgba(255, 255, 255, 0.2);
}

.dialogue-box--student .dialogue-box__body,
.dialogue-box--player .dialogue-box__body {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(242, 211, 136, 0.2)),
    rgba(255, 255, 255, 0.2);
}

@media (max-width: 640px) {
  .dialogue-box {
    --dialogue-avatar: 3.5rem;
    --dialogue-gap: 0.32rem;
    max-width: 100%;
  }

  .dialogue-box__body {
    max-width: min(var(--dialogue-bubble-max), calc(100vw - 4.1rem));
    padding: 0.52rem 0.64rem;
  }

  .dialogue-box--has-dataset .dialogue-box__body {
    min-height: 0;
    padding: 0.58rem 0.64rem 0.64rem;
  }

  .dialogue-box--left {
    flex-direction: column;
    align-items: flex-start;
  }

  .dialogue-box--right {
    flex-direction: column;
    align-items: flex-end;
  }

  .dialogue-box--center {
    align-items: center;
  }

  .dialogue-box--center .dialogue-box__body {
    max-width: min(var(--dialogue-bubble-max), calc(100% - 0.5rem));
  }

  .dialogue-box__avatar-shell {
    padding: 0.15rem;
  }
}
</style>
