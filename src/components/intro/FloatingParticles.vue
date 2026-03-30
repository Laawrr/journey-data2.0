<script setup>
import { computed } from 'vue'

const props = defineProps({
  count: {
    type: Number,
    default: 16
  }
})

const particles = computed(() =>
  Array.from({ length: props.count }, (_, index) => ({
    id: `particle-${index}`,
    top: `${6 + ((index * 13) % 84)}%`,
    left: `${4 + ((index * 17) % 90)}%`,
    size: `${4 + (index % 4) * 3}px`,
    delay: `${(index % 7) * 0.35}s`,
    duration: `${6 + (index % 5)}s`
  }))
)
</script>

<template>
  <div class="floating-particles" aria-hidden="true">
    <span
      v-for="particle in particles"
      :key="particle.id"
      class="floating-particles__item sparkle-twinkle"
      :style="{
        top: particle.top,
        left: particle.left,
        width: particle.size,
        height: particle.size,
        '--delay': particle.delay,
        '--duration': particle.duration
      }"
    ></span>
  </div>
</template>

<style scoped>
.floating-particles {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.floating-particles__item {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  box-shadow:
    0 0 12px rgba(255, 255, 255, 0.78),
    0 0 20px rgba(242, 211, 136, 0.48);
}
</style>
