<script setup>
const props = defineProps({
  active: {
    type: Boolean,
    default: false
  },
  variant: {
    type: String,
    default: 'success'
  },
  particleCount: {
    type: Number,
    default: 18
  }
})

const particles = Array.from({ length: props.particleCount }, (_, index) => ({
  id: index,
  style: {
    '--x': `${(index % 6) * 18 - 45}%`,
    '--y': `${Math.floor(index / 6) * 16 - 24}%`,
    '--delay': `${index * 36}ms`,
    '--duration': `${880 + (index % 4) * 120}ms`
  }
}))
</script>

<template>
  <Transition name="celebration-burst">
    <div v-if="active" class="celebration-burst" :class="`celebration-burst--${variant}`" aria-hidden="true">
      <div class="celebration-burst__ring"></div>
      <div class="celebration-burst__core"></div>
      <span
        v-for="particle in particles"
        :key="particle.id"
        class="celebration-burst__particle"
        :style="particle.style"
      ></span>
    </div>
  </Transition>
</template>

<style scoped>
.celebration-burst {
  position: fixed;
  inset: 0;
  z-index: 58;
  pointer-events: none;
  overflow: hidden;
}

.celebration-burst__ring,
.celebration-burst__core {
  position: absolute;
  left: 50%;
  top: 42%;
  transform: translate(-50%, -50%);
  border-radius: 999px;
}

.celebration-burst__ring {
  width: 140px;
  height: 140px;
  border: 3px solid rgba(79, 138, 120, 0.34);
  animation: celebrationRing 900ms ease-out forwards;
}

.celebration-burst__core {
  width: 64px;
  height: 64px;
  background: radial-gradient(circle, rgba(242, 211, 136, 0.76), rgba(242, 211, 136, 0));
  animation: celebrationCore 720ms ease-out forwards;
}

.celebration-burst__particle {
  position: absolute;
  left: calc(50% + var(--x));
  top: calc(42% + var(--y));
  width: 14px;
  height: 14px;
  border-radius: 4px;
  background: linear-gradient(180deg, rgba(79, 138, 120, 0.98), rgba(242, 211, 136, 0.94));
  opacity: 0;
  animation: celebrationParticle var(--duration) cubic-bezier(0.21, 1, 0.35, 1) forwards;
  animation-delay: var(--delay);
}

.celebration-burst--final .celebration-burst__ring {
  border-color: rgba(242, 211, 136, 0.52);
}

.celebration-burst--final .celebration-burst__particle {
  background: linear-gradient(180deg, rgba(242, 211, 136, 0.98), rgba(135, 76, 98, 0.94));
}

@keyframes celebrationRing {
  from {
    opacity: 0.8;
    transform: translate(-50%, -50%) scale(0.65);
  }

  to {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1.5);
  }
}

@keyframes celebrationCore {
  from {
    opacity: 0.85;
    transform: translate(-50%, -50%) scale(0.7);
  }

  to {
    opacity: 0;
    transform: translate(-50%, -50%) scale(2);
  }
}

@keyframes celebrationParticle {
  0% {
    opacity: 0;
    transform: translate3d(0, 0, 0) scale(0.8) rotate(0deg);
  }

  20% {
    opacity: 1;
  }

  100% {
    opacity: 0;
    transform:
      translate3d(calc(var(--x) * 0.32), calc(var(--y) * 0.6 - 26px), 0)
      scale(1.12)
      rotate(18deg);
  }
}

.celebration-burst-enter-active,
.celebration-burst-leave-active {
  transition: opacity 180ms ease;
}

.celebration-burst-enter-from,
.celebration-burst-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .celebration-burst__ring,
  .celebration-burst__core,
  .celebration-burst__particle,
  .celebration-burst-enter-active,
  .celebration-burst-leave-active {
    animation: none !important;
    transition: none !important;
  }

  .celebration-burst {
    display: none;
  }
}
</style>
