<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { prepareOfflineMode } from '@/services/offline/readiness'
import { usePwaStore } from '@/stores/pwa'

const props = defineProps({
  open: { type: Boolean, default: false }
})

const emit = defineEmits(['close'])
const pwaStore = usePwaStore()

function handleKeydown(event) {
  if (event.key === 'Escape') handleClose()
}

const phase = ref('idle')
const currentStep = ref(-1)
const errorMessage = ref('')

const steps = [
  { id: 'install', label: 'Installing all modules...' },
  { id: 'prepare', label: 'Preparing offline content...' },
  { id: 'finalize', label: 'Finalizing setup...' }
]

function stepState(index) {
  if (phase.value === 'success') return 'done'
  if (phase.value === 'error') {
    if (index < currentStep.value) return 'done'
    if (index === currentStep.value) return 'error'
    return 'pending'
  }
  if (index < currentStep.value) return 'done'
  if (index === currentStep.value && phase.value === 'running') return 'active'
  return 'pending'
}

const isRunning = computed(() => phase.value === 'running')

const statusDescription = computed(() => {
  switch (phase.value) {
    case 'success':
      return 'Setup complete. Quest content is saved to this device for offline access.'
    case 'error':
      return errorMessage.value || 'Setup ran into an issue. You can try again.'
    case 'running':
      if (currentStep.value === 0) return 'Setting up the app on your device...'
      if (currentStep.value === 1) return 'Downloading quest data and media for offline access...'
      if (currentStep.value === 2) return 'Almost done...'
      return 'Getting things ready...'
    default:
      return 'This will install the app and prepare it for offline use.'
  }
})

async function startSetup() {
  phase.value = 'running'
  currentStep.value = 0
  errorMessage.value = ''

  try {
    if (pwaStore.deferredPrompt) {
      await pwaStore.promptInstall()
    }
    await new Promise((resolve) => setTimeout(resolve, 600))

    currentStep.value = 1
    const result = await prepareOfflineMode()

    currentStep.value = 2
    await new Promise((resolve) => setTimeout(resolve, 400))

    if (result.lastError) {
      phase.value = 'error'
      errorMessage.value = result.lastError
    } else {
      phase.value = 'success'
      currentStep.value = steps.length
      pwaStore.markSetupCompleted()
    }
  } catch (error) {
    phase.value = 'error'
    errorMessage.value = error.message || 'Something went wrong during setup.'
  }
}

function handleClose() {
  if (isRunning.value) return
  phase.value = 'idle'
  currentStep.value = -1
  errorMessage.value = ''
  emit('close')
}

function handleRetry() {
  startSetup()
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeydown)
      if (phase.value === 'idle') startSetup()
    } else {
      document.removeEventListener('keydown', handleKeydown)
    }
  }
)

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="install-modal">
      <div v-if="open" class="install-modal" role="dialog" aria-modal="true" aria-labelledby="install-modal-heading">
        <div class="install-modal__scrim" @click="handleClose"></div>
        <section class="install-modal__panel page-card section-card stack-md">
          <div class="stack-sm">
            <span class="eyebrow">App Setup</span>
            <h2 id="install-modal-heading" class="heading-md">
              {{
                phase === 'success'
                  ? 'App is ready!'
                  : phase === 'error'
                    ? 'Setup incomplete'
                    : 'Setting up your app'
              }}
            </h2>
            <p class="text-soft install-modal__desc">{{ statusDescription }}</p>
          </div>

          <div class="install-modal__steps">
            <div
              v-for="(step, i) in steps"
              :key="step.id"
              class="install-modal__step"
              :class="`install-modal__step--${stepState(i)}`"
            >
              <span class="install-modal__step-icon">
                <span
                  v-if="stepState(i) === 'active'"
                  class="install-modal__spinner"
                  aria-hidden="true"
                ></span>
                <svg
                  v-else-if="stepState(i) === 'done'"
                  class="install-modal__check"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <svg
                  v-else-if="stepState(i) === 'error'"
                  class="install-modal__x-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
                <span v-else class="install-modal__dot" aria-hidden="true"></span>
              </span>
              <span class="install-modal__step-label">{{ step.label }}</span>
            </div>
          </div>

          <div v-if="phase === 'success' || phase === 'error'" class="install-modal__actions pill-row">
            <button
              v-if="phase === 'success'"
              class="button button-primary"
              type="button"
              @click="handleClose"
            >
              Done
            </button>
            <template v-else-if="phase === 'error'">
              <button class="button button-accent" type="button" @click="handleRetry">
                Try Again
              </button>
              <button class="button button-ghost" type="button" @click="handleClose">Close</button>
            </template>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.install-modal {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: center;
  padding: 1rem;
}

.install-modal__scrim {
  position: absolute;
  inset: 0;
  background: rgba(31, 25, 30, 0.34);
  backdrop-filter: blur(8px);
}

.install-modal__panel {
  position: relative;
  width: min(480px, 100%);
  max-height: min(88vh, 42rem);
  overflow-x: hidden;
  overflow-y: auto;
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.18), transparent 32%),
    rgba(247, 251, 250, 0.98);
}

.install-modal__desc {
  margin: 0;
  max-width: 38ch;
  line-height: 1.65;
}

.install-modal__steps {
  display: grid;
  gap: 0.6rem;
}

.install-modal__step {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 0.85rem;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(135, 76, 98, 0.06);
  transition:
    background var(--transition-base),
    border-color var(--transition-base);
}

.install-modal__step--active {
  background: rgba(242, 211, 136, 0.18);
  border-color: rgba(242, 211, 136, 0.32);
}

.install-modal__step--done {
  background: rgba(167, 210, 203, 0.18);
  border-color: rgba(79, 138, 120, 0.16);
}

.install-modal__step--error {
  background: rgba(164, 78, 82, 0.08);
  border-color: rgba(164, 78, 82, 0.16);
}

.install-modal__step-icon {
  display: grid;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  flex-shrink: 0;
}

.install-modal__spinner {
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 999px;
  border: 2.5px solid rgba(135, 76, 98, 0.18);
  border-top-color: rgba(135, 76, 98, 0.78);
  animation: install-modal-spin 820ms linear infinite;
}

@keyframes install-modal-spin {
  to {
    transform: rotate(360deg);
  }
}

.install-modal__check {
  width: 1.25rem;
  height: 1.25rem;
  color: var(--color-success);
}

.install-modal__x-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: var(--color-danger);
}

.install-modal__dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background: rgba(135, 76, 98, 0.2);
}

.install-modal__step-label {
  font-weight: 700;
  font-size: 0.92rem;
  color: var(--color-text);
}

.install-modal__step--pending .install-modal__step-label {
  color: var(--color-text-soft);
}

.install-modal__step--done .install-modal__step-label {
  color: var(--color-success);
}

.install-modal__step--error .install-modal__step-label {
  color: var(--color-danger);
}

.install-modal__actions {
  justify-content: flex-start;
  align-items: center;
}

.install-modal-enter-active,
.install-modal-leave-active {
  transition: opacity 220ms ease;
}

.install-modal-enter-active .install-modal__panel,
.install-modal-leave-active .install-modal__panel {
  transition:
    opacity 220ms ease,
    transform 220ms ease;
}

.install-modal-enter-from,
.install-modal-leave-to {
  opacity: 0;
}

.install-modal-enter-from .install-modal__panel,
.install-modal-leave-to .install-modal__panel {
  opacity: 0;
  transform: scale(0.95) translateY(8px);
}

@media (max-width: 640px) {
  .install-modal__actions {
    justify-content: stretch;
  }

  .install-modal__actions :deep(.button) {
    flex: 1 1 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .install-modal-enter-active,
  .install-modal-leave-active,
  .install-modal-enter-active .install-modal__panel,
  .install-modal-leave-active .install-modal__panel {
    transition: none !important;
  }

  .install-modal__spinner {
    animation: none !important;
  }
}
</style>
