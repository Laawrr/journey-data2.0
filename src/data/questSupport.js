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
      'Complete all multiple choice, numeric, and true-or-false items before submitting.',
      'Use what you learned about mean, median, and mode to avoid rushing the conceptual questions.',
      'After submitting, read the correction notes before you continue to END QUEST.'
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
  },
  'quest-6': {
    eyebrow: 'Correct Answers',
    title: 'The Royal Trial answer key',
    description: 'Use this guide to review the final assessment before entering END QUEST.',
    sections: [
      {
        title: 'Part 1 answers',
        lines: [
          '1. Mean uses all values.',
          '2. Median is least affected by outliers.',
          '3. Mode is the most frequent value.',
          '4. The mean of 8, 10, 12, 14, 16 is 12.',
          '5. The mode of 2, 3, 3, 4, 5, 3, 6 is 3.'
        ]
      },
      {
        title: 'Part 2 answers',
        lines: [
          '1. True: mean is affected by extreme values.',
          '2. True: median requires data to be arranged.',
          '3. True: some datasets have no mode.',
          '4. False: central tendency describes the center, not the spread.',
          '5. True: two datasets can share a mean while having different distributions.'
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
      'Welcome to the Gate of Curiosity. The king compares Merchant A and Merchant B and asks who tells the truth. Read the sales data carefully. Merchant B has the higher mean, but one extreme sales day changes the story. Use the guide questions to explain what the average hides.'
  },
  'quest-2': {
    label: 'Royal narrator',
    title: 'Marketplace Challenge narration',
    script:
      'Welcome to the Marketplace Challenge. Two basketball teams argue about which team performs better. Read each score list, compare the mean, median, and mode, and decide which team is more consistent. Use the data cards before answering the final question.'
  },
  'quest-4': {
    label: 'Royal narrator',
    title: 'School of Truth narration',
    script:
      'Welcome to the School of Truth. Compare Section Euclid and Section Pascal carefully. Calculate the mean and median for both sections, notice the outlier in Euclid, and decide which measure is fairer for describing each class.'
  },
  'quest-5': {
    label: 'Royal narrator',
    title: 'Final Quest narration',
    script:
      'Welcome to the Final Quest. The king asks when the mean should be trusted and when the median should be trusted. Review the temperature data, justify the best measure, create your own dataset, and explain your reasoning clearly in every response.'
  },
  'quest-6': {
    label: 'Royal narrator',
    title: 'Royal Trial narration',
    script:
      'Welcome to the Royal Trial. You must now defend the truth before the king. This assessment checks your understanding of mean, median, and mode through multiple choice, number response, and true or false questions. Answer every question carefully, then review the score and corrections after submission.'
  },
  'end-quest': {
    label: 'Royal narrator',
    title: 'End Quest narration',
    script:
      'Welcome to End Quest. The journey is almost complete. Review each completed quest, confirm the final score and progress summary, and use the final action button to mark the full learning path as passed.'
  }
}

const QUEST_THREE_NARRATION = {
  'temple-of-the-mean': {
    label: 'Temple narrator',
    title: 'Temple of the Mean narration',
    script:
      'Welcome to the Temple of the Mean. Mean uses every value in the dataset. Study the formula, follow the worked example, and notice in the mean lab how every point moves the balance point of the data.'
  },
  'hall-of-median': {
    label: 'Hall narrator',
    title: 'Hall of Median narration',
    script:
      'Welcome to the Hall of Median. Arrange the numbers from least to greatest, then find the middle value. Median stays steady even when one number becomes unusually large or unusually small. Read the example and focus on why the middle matters more than the extremes.'
  },
  'chamber-of-the-mode': {
    label: 'Chamber narrator',
    title: 'Chamber of the Mode narration',
    script:
      'Welcome to the Chamber of the Mode. Mode reveals the value that appears most often. Read the patterns in the example and focus on repetition, popularity, and the most common result before finishing Quest 3.'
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
