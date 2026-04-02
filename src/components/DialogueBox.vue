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
  }
})
</script>

<template>
  <article
    class="dialogue-box"
    :class="[`dialogue-box--${tone}`, `dialogue-box--${align || 'left'}`]"
  >
    <div class="dialogue-box__avatar-shell">
      <img v-if="avatarSrc" class="dialogue-box__avatar" :src="avatarSrc" :alt="speaker" />
    </div>

    <div class="dialogue-box__body">
      <div class="dialogue-box__heading">
        <header>{{ speaker }}</header>
        <span v-if="role" class="dialogue-box__role">{{ role }}</span>
      </div>
      <p>{{ text }}</p>
    </div>
  </article>
</template>

<style scoped>
.dialogue-box {
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
}

.dialogue-box--left .dialogue-box__body {
  text-align: left;
}

.dialogue-box--right {
  flex-direction: row-reverse;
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
}

.dialogue-box--center .dialogue-box__avatar-shell {
  margin-inline: auto;
}

.dialogue-box--center .dialogue-box__body {
  text-align: center;
  max-width: 40rem;
}

.dialogue-box--center .dialogue-box__heading {
  justify-content: center;
}

.dialogue-box__avatar-shell {
  flex: 0 0 auto;
  width: 96px;
  height: 96px;
  display: grid;
  place-items: end center;
  padding: 0.35rem;
  border-radius: var(--radius-lg);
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
  box-shadow: 0 10px 24px rgba(89, 122, 116, 0.08);
  backdrop-filter: blur(14px) saturate(135%);
  -webkit-backdrop-filter: blur(14px) saturate(135%);
}

.dialogue-box__avatar {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.dialogue-box__body {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  display: grid;
  gap: 0.55rem;
  padding: 1rem 1.1rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--dialogue-card-border, rgba(255, 255, 255, 0.44));
  background:
    linear-gradient(
      180deg,
      var(--dialogue-card-top, rgba(255, 255, 255, 0.58)),
      var(--dialogue-card-bottom, rgba(247, 251, 250, 0.42))
    ),
    var(--dialogue-card-base, rgba(255, 255, 255, 0.16));
  box-shadow: 0 10px 24px rgba(89, 122, 116, 0.08);
  backdrop-filter: blur(15px) saturate(135%);
  -webkit-backdrop-filter: blur(15px) saturate(135%);
}

.dialogue-box__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.6rem 0.7rem;
}

.dialogue-box header {
  color: var(--color-primary);
  font-weight: 800;
  font-size: 1.02rem;
  line-height: 1.1;
}

.dialogue-box__role {
  display: inline-flex;
  align-items: center;
  padding: 0.28rem 0.65rem;
  border-radius: 999px;
  background: rgba(135, 76, 98, 0.08);
  color: var(--color-text-soft);
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  line-height: 1;
}

.dialogue-box p {
  margin: 0;
  line-height: 1.65;
  font-size: 1.02rem;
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

  .dialogue-box__avatar-shell {
    width: 80px;
    height: 80px;
  }
}
</style>
