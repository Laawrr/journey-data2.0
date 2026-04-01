export const QUEST_TUTORIALS = {
  'quest-3': {
    eyebrow: 'Chapter Guide',
    title: 'Chapter 3 steps',
    description: 'Walk through the three halls in order.',
    steps: [
      'Read each hall in order.',
      'Try the lab when it appears.',
      'Finish the last hall to clear the chapter.'
    ]
  },
  'quest-6': {
    eyebrow: 'Chapter Guide',
    title: 'Chapter 6 steps',
    description: 'Finish each part of the final check.',
    steps: [
      'Answer every required step.',
      'Take your time with the math and concept items.',
      'Read the notes before you move on.'
    ]
  },
  'end-quest': {
    eyebrow: 'Journey Guide',
    title: 'Final journey steps',
    description: 'Check your full record before you finish the story.',
    steps: [
      'Check that every main quest is complete.',
      'Look at your progress one last time.',
      'Use the final button to finish the journey.'
    ]
  }
}

const QUEST_SUPPORT_NOTES = {
  'quest-3': {
    eyebrow: 'Quick Notes',
    title: 'Quest 3 key ideas',
    description: 'Each hall shows one way to describe the center of data.',
    sections: [
      {
        title: 'Temple of the Mean',
        lines: [
          'Mean uses all values in the dataset.',
          'A very high or low value can pull the mean.'
        ]
      },
      {
        title: 'Hall of Median',
        lines: [
          'Median is the middle value after sorting the data.',
          'Median stays steadier when one value is far away.'
        ]
      },
      {
        title: 'Chamber of the Mode',
        lines: [
          'Mode is the value that appears most often.',
          'A data set can have one mode, many modes, or no mode.'
        ]
      }
    ]
  }
}

export function getQuestTutorial(questId) {
  return QUEST_TUTORIALS[questId] || null
}

export function getQuestSolution(questId) {
  return QUEST_SUPPORT_NOTES[questId] || null
}
