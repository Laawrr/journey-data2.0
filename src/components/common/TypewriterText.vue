<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  text: {
    type: String,
    required: true
  },
  tag: {
    type: String,
    default: 'p'
  },
  active: {
    type: Boolean,
    default: true
  },
  animate: {
    type: Boolean,
    default: true
  },
  delay: {
    type: Number,
    default: 0
  },
  speed: {
    type: Number,
    default: 18
  }
})

const renderedText = ref('')
let startTimer = 0
let typeTimer = 0

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function clearTimers() {
  if (startTimer) {
    window.clearTimeout(startTimer)
    startTimer = 0
  }

  if (typeTimer) {
    window.clearInterval(typeTimer)
    typeTimer = 0
  }
}

function renderText() {
  clearTimers()

  const sourceText = String(props.text || '')

  if (!props.active || !props.animate || prefersReducedMotion()) {
    renderedText.value = sourceText
    return
  }

  renderedText.value = ''

  startTimer = window.setTimeout(() => {
    let index = 0

    typeTimer = window.setInterval(() => {
      index += 1
      renderedText.value = sourceText.slice(0, index)

      if (index >= sourceText.length) {
        clearTimers()
      }
    }, Math.max(props.speed, 10))
  }, Math.max(props.delay, 0))
}

watch(
  () => [props.text, props.active, props.animate, props.delay, props.speed],
  renderText,
  { immediate: true }
)

onBeforeUnmount(() => {
  clearTimers()
})
</script>

<template>
  <component :is="tag">{{ renderedText }}</component>
</template>
