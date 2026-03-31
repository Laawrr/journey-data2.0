export const QUEST_TUTORIALS = {
  'quest-1': {
    eyebrow: 'Tutorial',
    title: 'How to clear Quest 1',
    description: 'Compare both merchants before deciding what the mean is hiding.',
    steps: [
      'Read both sales lists carefully and identify which merchant has the higher average.',
      'Notice that Merchant B has one very large sale that pulls the mean upward.',
      'Explain why the king should look beyond the average and consider consistency too.'
    ]
  },
  'quest-2': {
    eyebrow: 'Tutorial',
    title: 'How to clear Quest 2',
    description: 'Work through mean, median, mode, and consistency in order.',
    steps: [
      'Compute the mean for each team first to compare their overall average score.',
      'Arrange the scores and confirm both medians before checking whether a mode exists.',
      'Use the spread of the scores to decide which team is more consistent.'
    ]
  },
  'quest-3': {
    eyebrow: 'Tutorial',
    title: 'How to use Quest 3',
    description: 'Read each story scene in order and interact with the mean lab in Scene 1.',
    steps: [
      'Use the Next button to move through the Temple of the Mean, Hall of Median, and Chamber of the Mode.',
      'Drag the data points in the mean lab to see how the mean changes instantly.',
      'Finish Scene 3 before the quest can be marked complete.'
    ]
  },
  'quest-4': {
    eyebrow: 'Tutorial',
    title: 'How to clear Quest 4',
    description: 'Compare the class scores using both mean and median before judging fairness.',
    steps: [
      'Calculate the mean and median for both Section Euclid and Section Pascal.',
      'Watch for the extreme score in Euclid because it changes the mean strongly.',
      'Explain which measure is fairest for each class and why average alone can be misleading.'
    ]
  },
  'quest-5': {
    eyebrow: 'Tutorial',
    title: 'How to clear Quest 5',
    description: 'Choose the right center, then build your own example and defend it.',
    steps: [
      'Decide whether mean or median best represents the temperature data and justify your choice.',
      'Create a dataset where one large value lifts the mean higher than the median.',
      'Explain when the mean is trustworthy and when the median is safer to use.'
    ]
  },
  'quest-6': {
    eyebrow: 'Tutorial',
    title: 'How to clear The Royal Trial',
    description: 'Answer every assessment item, then use the feedback to review your mastery.',
    steps: [
      'Complete all required items before submitting.',
      'Use what you learned about mean, median, and mode to avoid rushing the conceptual questions.',
      'After submitting, read the sheet-based correction notes before you continue to END QUEST.'
    ]
  },
  'end-quest': {
    eyebrow: 'Tutorial',
    title: 'How to finish the journey',
    description: 'Review the full record before locking the final PASSED result.',
    steps: [
      'Check that every main quest is marked completed in the summary list.',
      'Review the overall progress and score cards one last time.',
      'Use the final action button to mark the journey as PASSED and open the summary page.'
    ]
  }
}

const QUEST_SUPPORT_NOTES = {
  'quest-3': {
    eyebrow: 'Lesson Summary',
    title: 'Quest 3 key ideas',
    description: 'The three halls each reveal a different way to describe the center of data.',
    sections: [
      {
        title: 'Temple of the Mean',
        lines: [
          'Mean uses all values in the dataset.',
          'Outliers can pull the mean away from where most values sit.'
        ]
      },
      {
        title: 'Hall of Median',
        lines: [
          'Median is the middle value after arranging the data in order.',
          'Median stays more stable when one value is unusually high or low.'
        ]
      },
      {
        title: 'Chamber of the Mode',
        lines: [
          'Mode is the value that appears most often.',
          'A dataset can have one mode, many modes, or no mode at all.'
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

