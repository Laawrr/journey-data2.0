export function getQuestEntryScene(quest) {
  if (!quest) {
    return null
  }

  if (quest.id === 'end-quest') {
    return {
      eyebrow: 'Final Chapter',
      title: 'The Journey Ends',
      subtitle: 'The closing scene opens.',
      tone: 'final'
    }
  }

  return {
    eyebrow: `Entering Chapter ${quest.order}`,
    title: quest.title,
    subtitle: quest.subtitle || 'Preparing the next chapter.',
    tone: 'default'
  }
}

export function getForwardScene(nextQuest) {
  if (!nextQuest) {
    return {
      eyebrow: 'Journey Updated',
      title: 'Returning to the quest map',
      subtitle: 'Your latest chapter progress has been saved.',
      tone: 'success'
    }
  }

  if (nextQuest.id === 'end-quest') {
    return {
      eyebrow: 'Final Gate Open',
      title: 'The Journey Ends',
      subtitle: 'The closing scene is ready.',
      tone: 'final'
    }
  }

  return {
    eyebrow: 'Preparing the Next Chapter',
    title: `Entering ${nextQuest.title}`,
    subtitle: 'The next story scene is opening.',
    tone: 'default'
  }
}

export function getQuestCompletionBanner(quest, nextQuest) {
  if (!quest) {
    return null
  }

  if (nextQuest?.id === 'end-quest') {
    return {
      eyebrow: 'Chapter Complete',
      title: `${quest.title} cleared`,
      message: 'END QUEST is now open and ready for the final story step.',
      tone: 'final'
    }
  }

  if (nextQuest) {
    return {
      eyebrow: 'Chapter Complete',
      title: `${quest.title} cleared`,
      message: `${nextQuest.title} is now ready.`,
      tone: 'success'
    }
  }

  return {
    eyebrow: 'Chapter Complete',
    title: `${quest.title} cleared`,
    message: 'Your journey progress has been updated.',
    tone: 'success'
  }
}

export function getJourneyCompletionBanner() {
  return {
    eyebrow: 'Journey Passed',
    title: 'The full learning path is complete',
    message: 'Your final summary is ready to present.',
    tone: 'final'
  }
}

export function getSummaryScene() {
  return {
    eyebrow: 'Final Summary',
    title: 'Preparing the final report',
    subtitle: 'Every completed stage is being gathered into one summary.',
    tone: 'success'
  }
}
