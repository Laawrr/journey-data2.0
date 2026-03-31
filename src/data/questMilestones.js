export function getQuestMilestoneBadge(questId) {
  const badgeMap = {
    'quest-1': {
      emblem: 'MEAN',
      title: 'The Wise Mean',
      description: 'You recognized how one extreme value can change the average.'
    },
    'quest-2': {
      emblem: 'MODE',
      title: 'The Repeating Mode',
      description: 'You compared the center measures and found the most consistent team.'
    },
    'quest-3': {
      emblem: 'TRUTH',
      title: 'Truth Seeker',
      description: 'You completed the discussion checkpoint and kept the quest moving forward.'
    },
    'quest-4': {
      emblem: 'MEDIAN',
      title: 'The Balanced Median',
      description: 'You chose the fairest middle value when the data became uneven.'
    },
    'quest-5': {
      emblem: 'CENTER',
      title: 'Center Finder',
      description: 'You judged when to trust the mean and when to trust the median.'
    },
    'quest-6': {
      emblem: 'TRIAL',
      title: 'Royal Defender',
      description: 'You completed the final assessment and defended the truth before the king.'
    },
    'end-quest': {
      emblem: 'FINAL',
      title: 'Quest Conqueror',
      description: 'You completed the full learning path and reached the final result.',
      tone: 'final'
    }
  }

  const badge = badgeMap[questId]
  return badge ? { ...badge } : null
}

export function getQuestEntryScene(quest) {
  if (!quest) {
    return null
  }

  if (quest.id === 'end-quest') {
    return {
      eyebrow: 'Final Stage',
      title: 'Entering END QUEST',
      subtitle: 'The final checkpoint is opening.',
      tone: 'final'
    }
  }

  return {
    eyebrow: `Entering Quest ${quest.order}`,
    title: quest.title,
    subtitle: quest.subtitle || 'Preparing the challenge.',
    tone: 'default'
  }
}

export function getForwardScene(nextQuest) {
  if (!nextQuest) {
    return {
      eyebrow: 'Journey Updated',
      title: 'Returning to the dashboard',
      subtitle: 'Your latest quest progress has been recorded.',
      tone: 'success'
    }
  }

  if (nextQuest.id === 'end-quest') {
    return {
      eyebrow: 'Final Gate Open',
      title: 'Entering END QUEST',
      subtitle: 'The last stage is now ready.',
      tone: 'final'
    }
  }

  return {
    eyebrow: 'Preparing the Challenge',
    title: `Entering ${nextQuest.title}`,
    subtitle: 'The next scene of the learning quest is unfolding.',
    tone: 'default'
  }
}

export function getQuestCompletionBanner(quest, nextQuest) {
  if (!quest) {
    return null
  }

  if (nextQuest?.id === 'end-quest') {
    return {
      eyebrow: 'Quest Complete',
      title: `${quest.title} cleared`,
      message: 'END QUEST is now unlocked and ready for the final checkpoint.',
      tone: 'final'
    }
  }

  if (nextQuest) {
    return {
      eyebrow: 'Quest Complete',
      title: `${quest.title} cleared`,
      message: `${nextQuest.title} is now ready.`,
      tone: 'success'
    }
  }

  return {
    eyebrow: 'Quest Complete',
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
