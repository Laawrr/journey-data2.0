<script setup>
defineProps({
  label: {
    type: String,
    required: true
  },
  tone: {
    type: String,
    default: 'default'
  }
})
</script>

<template>
  <span class="quest-label-capsule" :class="`quest-label-capsule--${tone}`">
    {{ label }}
  </span>
</template>

<style scoped>
.quest-label-capsule {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
  max-width: 100%;
  min-height: 2.6rem;
  padding: 0.55rem 1.05rem;
  border-radius: 999px;
  border: 1px solid rgba(135, 76, 98, 0.12);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 251, 250, 0.78)),
    rgba(242, 211, 136, 0.14);
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  box-shadow: 0 12px 24px rgba(89, 122, 116, 0.08);
}

.quest-label-capsule--ending {
  border-color: rgba(255, 255, 255, 0.26);
  background: rgba(255, 255, 255, 0.12);
  color: #fff8fb;
}
</style>
