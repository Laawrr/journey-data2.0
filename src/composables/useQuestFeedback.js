import { onBeforeUnmount, reactive, ref } from 'vue'

export function useQuestFeedback() {
  const transitionScene = reactive({
    visible: false,
    eyebrow: '',
    title: '',
    subtitle: '',
    tone: 'default'
  })

  const resultModal = reactive({
    open: false,
    variant: 'success',
    title: '',
    message: '',
    primaryLabel: 'Continue',
    secondaryLabel: 'Stay on this page'
  })

  const activeBanner = reactive({
    open: false,
    eyebrow: '',
    title: '',
    message: '',
    tone: 'success'
  })

  let timers = []
  let transitionTimer = 0
  let bannerTimer = 0

  function queueTimer(callback, delay) {
    const timerId = window.setTimeout(callback, delay)
    timers.push(timerId)
    return timerId
  }

  function clearTimer(timerId) {
    if (!timerId) {
      return 0
    }

    window.clearTimeout(timerId)
    timers = timers.filter((item) => item !== timerId)
    return 0
  }

  function clearQueuedTimers() {
    timers.forEach((timerId) => window.clearTimeout(timerId))
    timers = []
    transitionTimer = 0
    bannerTimer = 0
  }

  function showTransitionScene(scene, duration = 940) {
    transitionTimer = clearTimer(transitionTimer)
    Object.assign(transitionScene, {
      visible: true,
      eyebrow: scene?.eyebrow || '',
      title: scene?.title || '',
      subtitle: scene?.subtitle || '',
      tone: scene?.tone || 'default'
    })

    transitionTimer = queueTimer(() => {
      transitionScene.visible = false
      transitionTimer = 0
    }, duration)
  }

  function showResultModal(options = {}) {
    Object.assign(resultModal, {
      open: true,
      variant: options.variant || 'success',
      title: options.title || '',
      message: options.message || '',
      primaryLabel: options.primaryLabel || 'Continue',
      secondaryLabel: options.secondaryLabel || 'Stay on this page'
    })
  }

  function closeResultModal() {
    resultModal.open = false
  }

  function showBanner(options = {}, duration = 3600) {
    bannerTimer = clearTimer(bannerTimer)
    Object.assign(activeBanner, {
      open: true,
      eyebrow: options.eyebrow || '',
      title: options.title || '',
      message: options.message || '',
      tone: options.tone || 'success'
    })

    bannerTimer = queueTimer(() => {
      activeBanner.open = false
      bannerTimer = 0
    }, duration)
  }

  function closeBanner() {
    activeBanner.open = false
  }

  onBeforeUnmount(() => {
    clearQueuedTimers()
  })

  return {
    transitionScene,
    resultModal,
    activeBanner,
    showTransitionScene,
    showResultModal,
    closeResultModal,
    showBanner,
    closeBanner,
    clearQueuedTimers
  }
}
