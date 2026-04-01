<script setup>
import { computed } from 'vue'
import TypewriterText from '@/components/common/TypewriterText.vue'

const props = defineProps({
  speaker: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  },
  variant: {
    type: String,
    default: 'narrator'
  },
  align: {
    type: String,
    default: 'left'
  },
  showAvatar: {
    type: Boolean,
    default: true
  },
  animate: {
    type: Boolean,
    default: true
  },
  emphasis: {
    type: Boolean,
    default: false
  },
  typewriter: {
    type: Boolean,
    default: false
  },
  delay: {
    type: Number,
    default: 0
  }
})

const avatarLabel = computed(() =>
  props.speaker
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
)

const bubbleStyle = computed(() => ({
  '--delay': `${props.delay}s`
}))

const showSpeakerLabel = computed(() => !/^narrator$/i.test(String(props.speaker || '').trim()))
</script>

<template>
  <article
    class="narration-bubble"
    :class="[
      `narration-bubble--${variant}`,
      `narration-bubble--${align}`,
      {
        'narration-bubble--emphasis': emphasis,
        'animate-fade-up': animate
      }
    ]"
    :style="bubbleStyle"
  >
    <div v-if="showAvatar" class="narration-bubble__avatar" aria-hidden="true">{{ avatarLabel }}</div>

    <div class="narration-bubble__body">
      <header v-if="showSpeakerLabel" class="narration-bubble__header">
        <span class="narration-bubble__speaker">{{ speaker }}</span>
      </header>

      <TypewriterText
        class="narration-bubble__text"
        :text="text"
        tag="p"
        :animate="typewriter"
        :delay="typewriter ? delay * 1000 : 0"
        :speed="16"
      />
    </div>
  </article>
</template>

<style scoped>
.narration-bubble {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.85rem;
  align-items: start;
}

.narration-bubble--left .narration-bubble__body {
  text-align: left;
}

.narration-bubble--right {
  grid-template-columns: minmax(0, 1fr) auto;
  direction: rtl;
}

.narration-bubble--right .narration-bubble__avatar {
  direction: ltr;
}

.narration-bubble--right .narration-bubble__body,
.narration-bubble--right .narration-bubble__header,
.narration-bubble--right .narration-bubble__text {
  direction: ltr;
  text-align: right;
}

.narration-bubble--center {
  grid-template-columns: 1fr;
  justify-items: center;
  text-align: center;
}

.narration-bubble--center .narration-bubble__body {
  text-align: center;
  max-width: 40rem;
}

.narration-bubble__avatar {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 16px;
  font-family: var(--font-heading);
  font-size: 1rem;
  font-weight: 900;
  color: var(--color-primary);
  background: linear-gradient(180deg, rgba(242, 211, 136, 0.95), rgba(255, 255, 255, 0.94));
  box-shadow: 0 12px 20px rgba(135, 76, 98, 0.12);
}

.narration-bubble__body {
  position: relative;
  overflow: hidden;
  padding: 1rem 1.05rem;
  border: 1px solid rgba(135, 76, 98, 0.12);
  border-radius: 22px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.88), rgba(247, 251, 250, 0.96)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.14), transparent 42%);
  box-shadow: 0 18px 24px rgba(94, 77, 83, 0.08);
}

.narration-bubble__body::after {
  content: '';
  position: absolute;
  top: 18px;
  left: -8px;
  width: 18px;
  height: 18px;
  rotate: 45deg;
  border-left: 1px solid rgba(135, 76, 98, 0.12);
  border-bottom: 1px solid rgba(135, 76, 98, 0.12);
  background: rgba(255, 255, 255, 0.88);
}

.narration-bubble--right .narration-bubble__body::after {
  left: auto;
  right: -8px;
  border-left: 0;
  border-bottom: 0;
  border-top: 1px solid rgba(135, 76, 98, 0.12);
  border-right: 1px solid rgba(135, 76, 98, 0.12);
}

.narration-bubble__header {
  margin-bottom: 0.45rem;
}

.narration-bubble__speaker {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--color-primary);
  font-size: 0.82rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.narration-bubble__text {
  margin: 0;
  line-height: 1.7;
}

.narration-bubble--guide .narration-bubble__body {
  background:
    linear-gradient(180deg, rgba(167, 210, 203, 0.28), rgba(255, 255, 255, 0.94)),
    radial-gradient(circle at top right, rgba(255, 255, 255, 0.12), transparent 42%);
}

.narration-bubble--royal .narration-bubble__avatar {
  color: #fff8ef;
  background: linear-gradient(180deg, #874c62, #6f3f54);
}

.narration-bubble--royal .narration-bubble__body {
  border-color: rgba(242, 211, 136, 0.22);
  background:
    linear-gradient(180deg, rgba(135, 76, 98, 0.96), rgba(104, 59, 78, 0.94)),
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 40%);
  color: #fff8fb;
}

.narration-bubble--royal .narration-bubble__body::after {
  background: rgba(126, 70, 91, 0.94);
  border-color: rgba(242, 211, 136, 0.22);
}

.narration-bubble--royal .narration-bubble__speaker {
  color: rgba(242, 211, 136, 0.94);
}

.narration-bubble--emphasis .narration-bubble__body {
  box-shadow: 0 22px 32px rgba(135, 76, 98, 0.12);
  transform: translateY(-1px);
}

.narration-bubble--guardian .narration-bubble__body {
  background:
    linear-gradient(180deg, rgba(242, 211, 136, 0.3), rgba(255, 255, 255, 0.94)),
    radial-gradient(circle at top right, rgba(167, 210, 203, 0.14), transparent 42%);
}

@media (max-width: 640px) {
  .narration-bubble--left,
  .narration-bubble--right {
    grid-template-columns: 1fr;
    direction: ltr;
    justify-items: start;
  }

  .narration-bubble--right {
    justify-items: end;
  }

  .narration-bubble--right .narration-bubble__body,
  .narration-bubble--right .narration-bubble__header,
  .narration-bubble--right .narration-bubble__text {
    text-align: right;
  }

  .narration-bubble--center {
    justify-items: center;
  }

  .narration-bubble__avatar {
    width: 42px;
    height: 42px;
  }

  .narration-bubble__body::after {
    display: none;
  }
}
</style>
