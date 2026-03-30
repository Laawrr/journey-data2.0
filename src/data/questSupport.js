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

export const QUEST_SOLUTIONS = {
  'quest-1': {
    eyebrow: 'Correct Answers',
    title: 'Quest 1 solution',
    description: 'Merchant B has the higher mean, but the king still needs the full story.',
    sections: [
      {
        title: 'Higher average',
        lines: ['Merchant B has the higher mean: 630 compared with Merchant A at 600.']
      },
      {
        title: 'Why the claim is incomplete',
        lines: [
          'Merchant B is not telling the whole truth because one outlier, 1200, raises the mean sharply.',
          'Merchant A is more steady, so mean alone hides how consistent the sales really are.'
        ]
      }
    ]
  },
  'quest-2': {
    eyebrow: 'Correct Answers',
    title: 'Quest 2 solution',
    description: 'The center measures match, but the score patterns do not.',
    sections: [
      {
        title: 'Computed values',
        lines: [
          'Team Ginebra mean = 20, median = 20, mode = no mode.',
          'Team TNT mean = 20, median = 20, mode = 20.'
        ]
      },
      {
        title: 'Best conclusion',
        lines: [
          'Team TNT is more consistent because every score is exactly 20.',
          'Equal means and medians do not guarantee equal performance patterns.'
        ]
      }
    ]
  },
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
  },
  'quest-4': {
    eyebrow: 'Correct Answers',
    title: 'Quest 4 solution',
    description: 'Euclid and Pascal tell different stories because of the outlier in Euclid.',
    sections: [
      {
        title: 'Computed values',
        lines: [
          'Section Euclid mean = 72.8 and median = 88.',
          'Section Pascal mean = 82 and median = 80.'
        ]
      },
      {
        title: 'Fair measure',
        lines: [
          'Median is the better measure for Section Euclid because the score 9 is an outlier.',
          'For Section Pascal, the mean is reasonable because there is no single extreme score pulling the data far away.'
        ]
      }
    ]
  },
  'quest-5': {
    eyebrow: 'Correct Answers',
    title: 'Quest 5 solution',
    description: 'This final task checks whether you can choose the right measure for the situation.',
    sections: [
      {
        title: 'Temperature data',
        lines: [
          'Recommended answer: Mean.',
          'The temperatures 30, 31, 30, 32, and 35 stay fairly close together, so the mean uses all values without being distorted by a major outlier.'
        ]
      },
      {
        title: 'Example custom dataset',
        lines: [
          'A valid example is 1, 1, 2, 20.',
          'Its mean is 6 while its median is 1.5, so the mean is higher than the median.'
        ]
      },
      {
        title: 'Reflection guide',
        lines: [
          'Trust the mean when the data is balanced and does not contain extreme outliers.',
          'Trust the median when the data is skewed or when extreme values could mislead the average.'
        ]
      }
    ]
  }
}

const QUEST_NARRATION = {
  'quest-1': {
    label: 'Royal narrator',
    title: 'Gate of Curiosity narration',
    script:
      'In the Gate of Curiosity, the king compares two merchants. Merchant B has the higher average, but one extreme sales day changes the story. Look beyond the mean and explain what the average hides.'
  },
  'quest-2': {
    label: 'Royal narrator',
    title: 'Marketplace Challenge narration',
    script:
      'In the marketplace challenge, two basketball teams argue about who performs better. Compute the mean, median, and mode for each team, then decide which team is truly more consistent.'
  },
  'quest-4': {
    label: 'Royal narrator',
    title: 'School of Truth narration',
    script:
      'In the School of Truth, you compare Section Euclid and Section Pascal. Calculate the mean and median carefully, watch for the outlier in Euclid, and choose the fairest measure for each class.'
  },
  'quest-5': {
    label: 'Royal narrator',
    title: 'Final Quest narration',
    script:
      'In the final quest, the king asks you to decide when to trust the mean and when to trust the median. Justify the best measure for the temperature data, create your own dataset, and explain your reasoning clearly.'
  },
  'end-quest': {
    label: 'Royal narrator',
    title: 'End Quest narration',
    script:
      'The journey is almost complete. Review each completed quest, confirm the final progress summary, and then mark the entire learning path as passed.'
  }
}

const QUEST_THREE_NARRATION = {
  'temple-of-the-mean': {
    label: 'Temple narrator',
    title: 'Temple of the Mean narration',
    script:
      'Welcome to the Temple of the Mean. Mean uses every value in the dataset. As you drag the points in the mean lab, the royal marker moves to the balance point of all the numbers together.'
  },
  'hall-of-median': {
    label: 'Hall narrator',
    title: 'Hall of Median narration',
    script:
      'Welcome to the Hall of Median. Arrange the numbers from least to greatest, then find the middle. Median stays steady even when one number becomes unusually large or unusually small.'
  },
  'chamber-of-the-mode': {
    label: 'Chamber narrator',
    title: 'Chamber of the Mode narration',
    script:
      'Welcome to the Chamber of the Mode. Mode reveals the value that appears most often. It is useful when you want to identify repetition, popularity, or the most common result.'
  }
}

export function getQuestTutorial(questId) {
  return QUEST_TUTORIALS[questId] || null
}

export function getQuestSolution(questId) {
  return QUEST_SOLUTIONS[questId] || null
}

export function getQuestNarration(questId, sceneId = '') {
  if (questId === 'quest-3') {
    return QUEST_THREE_NARRATION[sceneId] || QUEST_THREE_NARRATION['temple-of-the-mean']
  }

  return QUEST_NARRATION[questId] || null
}
