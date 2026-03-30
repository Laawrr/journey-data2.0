<template>
  <div class="locked-overlay">
    <strong>Locked</strong>
    <span>Complete the previous quest to unlock this one.</span>
  </div>
</template>

<style scoped>
.locked-overlay {
  position: absolute;
  inset: 0;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 0.5rem;
  padding: 1.2rem;
  border-radius: inherit;
  background: rgba(247, 251, 250, 0.8);
  backdrop-filter: blur(6px);
  color: var(--color-text-soft);
  text-align: center;
}

.locked-overlay strong {
  color: var(--color-primary);
}
</style>

