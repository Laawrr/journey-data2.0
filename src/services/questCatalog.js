import { QUEST_BANNERS, STORY_ASSETS } from '@/data/storyArtwork'

const ROYAL_TRIAL_SECTIONS = [
  {
    id: 'part-1',
    title: 'Part 1: Multiple Choice',
    instruction: 'Read each statement carefully. Choose the letter of the correct answer.',
    questions: [
      {
        number: 1,
        key: 'usesAllValues',
        prompt: 'Which measure uses all values?',
        input: 'radio',
        options: ['Mode', 'Median', 'Mean', 'Range'],
        correctAnswer: 'Mean',
        explanation: 'Mean is computed using every value in the dataset.'
      },
      {
        number: 2,
        key: 'leastAffectedByOutliers',
        prompt: 'Which measure is least affected by outliers?',
        input: 'radio',
        options: ['Mean', 'Median', 'Mode', 'Range'],
        correctAnswer: 'Median',
        explanation: 'Median stays more stable because it depends on the middle position, not every distance.'
      },
      {
        number: 3,
        key: 'mostFrequentValue',
        prompt: 'The most frequent value is called:',
        input: 'radio',
        options: ['Mean', 'Median', 'Mode', 'Center'],
        correctAnswer: 'Mode',
        explanation: 'Mode identifies the value that appears most often.'
      },
      {
        number: 4,
        key: 'meanOfSet',
        prompt: 'Find the mean of the following data: 8, 10, 12, 14, 16',
        input: 'number',
        inputMode: 'numeric',
        placeholder: 'Type your answer',
        correctAnswer: 12,
        explanation: 'Add the numbers to get 60, then divide by 5 to get 12.'
      },
      {
        number: 5,
        key: 'modeOfBooks',
        prompt: 'The number of books read by students are: 2, 3, 3, 4, 5, 3, 6. What is the mode?',
        input: 'number',
        inputMode: 'numeric',
        placeholder: 'Type your answer',
        correctAnswer: 3,
        explanation: 'The value 3 appears most often, so it is the mode.'
      }
    ]
  },
  {
    id: 'part-2',
    title: 'Part 2: True or False',
    instruction: 'Choose whether each statement is True or False.',
    questions: [
      {
        number: 1,
        key: 'meanExtremeValues',
        prompt: 'Mean is affected by extreme values.',
        input: 'radio',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Extreme values can pull the mean upward or downward.'
      },
      {
        number: 2,
        key: 'medianArrangingData',
        prompt: 'Median requires arranging data.',
        input: 'radio',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'You must order the data first to locate the middle value.'
      },
      {
        number: 3,
        key: 'modeMayNotExist',
        prompt: 'Mode may not exist.',
        input: 'radio',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'If no value repeats, the dataset has no mode.'
      },
      {
        number: 4,
        key: 'centralTendencySpread',
        prompt: 'Central tendency describes the spread of data.',
        input: 'radio',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation: 'Central tendency describes the center, while spread describes how far values vary.'
      },
      {
        number: 5,
        key: 'sameMeanDifferentDistributions',
        prompt: 'Two datasets can have the same mean but different distributions.',
        input: 'radio',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Datasets can share one average while still being spread out in different ways.'
      }
    ]
  }
]

const ROYAL_TRIAL_FIELDS = ROYAL_TRIAL_SECTIONS.flatMap((section) =>
  section.questions.map((question) => ({
    key: question.key,
    label: question.prompt,
    type: question.input === 'radio' ? 'radio' : 'text',
    placeholder: question.placeholder || '',
    options: question.options || []
  }))
)

export const QUESTS = [
  {
    id: 'quest-1',
    type: 'quest',
    order: 1,
    isGraded: true,
    title: 'THE GATE OF CURIOSITY',
    pageTitle: 'Engage: THE GATE OF CURIOSITY',
    subtitle: 'Study the numbers, question the claim, and explain what the king should notice.',
    description: 'Compare Merchant A and Merchant B, then explain what the average hides.',
    cardImage: QUEST_BANNERS.quest1,
    heroArtwork: [
      {
        src: STORY_ASSETS.kingSword,
        alt: 'The king listening to the merchants',
        className: 'quest-layout__art--king'
      },
      {
        src: STORY_ASSETS.merchantA,
        alt: 'Merchant A',
        className: 'quest-layout__art--merchant-a'
      },
      {
        src: STORY_ASSETS.merchantB,
        alt: 'Merchant B',
        className: 'quest-layout__art--merchant-b'
      }
    ],
    instruction:
      'Read the sales data of Merchant A and Merchant B carefully. Observe the numbers and think about which merchant may have the higher average. Answer the questions thoughtfully and submit your response.',
    storyLead: 'The King calls two rice sellers from the palengke.',
    dialogues: [
      {
        speaker: 'King',
        text: 'Tell me, who is the better seller?'
      },
      {
        speaker: 'Merchant A',
        text: 'My sales are steady every day, Your Majesty.'
      },
      {
        speaker: 'Merchant B',
        text: 'My average is higher! I am the best!'
      },
      {
        speaker: 'King',
        text: 'Data Explorers, help me. Who is telling the truth?'
      }
    ],
    dataCards: [
      {
        title: 'Sales Data',
        tone: 'secondary',
        items: [
          'Merchant A: 500, 550, 600, 650, 700',
          'Merchant B: 300, 500, 550, 600, 1200'
        ]
      },
      {
        title: 'Guide Questions',
        tone: 'accent',
        items: [
          '1. Is Merchant B telling the whole truth?',
          '2. What could be misleading?'
        ]
      }
    ],
    task: {
      mode: 'form',
      title: 'Task / Quiz',
      prompt: 'Review the data, answer the guide questions, and submit your reasoning.',
      submitLabel: 'Submit Quest 1',
      fields: [
        {
          key: 'higherAverage',
          label: 'Who may have the higher average?',
          type: 'radio',
          options: ['Merchant A', 'Merchant B']
        },
        {
          key: 'wholeTruth',
          label: '1. Is Merchant B telling the whole truth?',
          type: 'textarea',
          placeholder: 'Write your explanation here.'
        },
        {
          key: 'misleading',
          label: '2. What could be misleading?',
          type: 'textarea',
          placeholder: 'Describe what could confuse the king.'
        }
      ]
    },
    completionText:
      'Quest 1 complete. You noticed that Merchant B has the higher average, but the claim is misleading because one very large sales value affects the result.'
  },
  {
    id: 'quest-2',
    type: 'quest',
    order: 2,
    isGraded: true,
    title: 'THE MARKETPLACE CHALLENGE',
    pageTitle: 'THE MARKETPLACE CHALLENGE',
    subtitle: 'Compute the measures and decide which team is stronger by data, not by noise.',
    description: 'Compute mean, median, mode, and consistency for two basketball teams.',
    cardImage: QUEST_BANNERS.quest2,
    heroArtwork: [
      {
        src: STORY_ASSETS.teamA,
        alt: 'Team Ginebra challenger',
        className: 'quest-layout__art--team-a'
      },
      {
        src: STORY_ASSETS.teamB,
        alt: 'Team TNT challenger',
        className: 'quest-layout__art--team-b'
      },
      {
        src: STORY_ASSETS.ring,
        alt: 'Royal contest ring',
        className: 'quest-layout__art--ring'
      }
    ],
    instruction:
      'Work with your group to examine the data provided. Discuss the questions together, solve them as a team, and submit your answers.',
    storyLead: 'You are divided into Data Explorer Teams.',
    dialogues: [
      {
        speaker: 'King',
        text: 'Both teams claim they are better. Prove it using data.'
      },
      {
        speaker: 'Team Ginebra Captain',
        text: 'We can score high points!'
      },
      {
        speaker: 'Team TNT Captain',
        text: 'We are always consistent!'
      },
      {
        speaker: 'King',
        text: 'Data Explorers, decide who is truly better.'
      }
    ],
    dataCards: [
      {
        title: 'Scenario',
        tone: 'secondary',
        items: [
          'Two basketball Teams claim superiority.',
          'Team Ginebra Scores: 20, 22, 18, 25, 15',
          'Team TNT Scores: 20, 20, 20, 20, 20'
        ]
      },
      {
        title: 'Task',
        tone: 'accent',
        items: [
          '1. Compute Mean',
          '2. Find Median',
          '3. Identify Mode',
          '4. Decide which team is more consistent'
        ]
      }
    ],
    task: {
      mode: 'form',
      title: 'Task / Quiz',
      prompt: 'Compute each measure carefully. Use "No mode" if a team has no repeated score.',
      submitLabel: 'Submit Quest 2',
      fields: [
        {
          key: 'ginebraMean',
          label: 'Team Ginebra Mean',
          type: 'text',
          placeholder: 'Enter the mean'
        },
        {
          key: 'tntMean',
          label: 'Team TNT Mean',
          type: 'text',
          placeholder: 'Enter the mean'
        },
        {
          key: 'ginebraMedian',
          label: 'Team Ginebra Median',
          type: 'text',
          placeholder: 'Enter the median'
        },
        {
          key: 'tntMedian',
          label: 'Team TNT Median',
          type: 'text',
          placeholder: 'Enter the median'
        },
        {
          key: 'ginebraMode',
          label: 'Team Ginebra Mode',
          type: 'text',
          placeholder: 'Enter the mode or No mode'
        },
        {
          key: 'tntMode',
          label: 'Team TNT Mode',
          type: 'text',
          placeholder: 'Enter the mode'
        },
        {
          key: 'consistentTeam',
          label: 'Which team is more consistent?',
          type: 'radio',
          options: ['Team Ginebra', 'Team TNT']
        }
      ]
    },
    completionText:
      'Quest 2 complete. You used mean, median, mode, and consistency to show that Team TNT is the steadier team.'
  },
  {
    id: 'quest-3',
    type: 'quest',
    order: 3,
    title: 'THE ROYAL HALL OF KNOWLEDGE',
    pageTitle: 'STATION 3: THE GATE OF CURIOSITY',
    subtitle: 'Travel through the Temple of the Mean, the Hall of Median, and the Chamber of the Mode.',
    description: 'Read the three temple scenes in order and complete the lesson to unlock Quest 4.',
    cardImage: QUEST_BANNERS.quest3,
    heroArtwork: [
      {
        src: STORY_ASSETS.wiseMean,
        alt: 'The Wise Mean guardian',
        className: 'quest-layout__art--wise-mean'
      },
      {
        src: STORY_ASSETS.balancedMedian,
        alt: 'The Balanced Median guardian',
        className: 'quest-layout__art--median'
      },
      {
        src: STORY_ASSETS.repeatingMode,
        alt: 'The Repeating Mode guardian',
        className: 'quest-layout__art--mode'
      }
    ],
    instruction:
      'Read each temple scene in order. Use Next to advance, and complete the quest only after Scene 3.',
    storyLead: 'The Royal Hall of Knowledge',
    dialogues: [
      {
        speaker: 'Guide',
        text: 'Travel through the three halls and learn how mean, median, and mode reveal the center of data.'
      }
    ],
    dataCards: [
      {
        title: 'Lesson Route',
        tone: 'secondary',
        items: [
          'Scene 1: The Royal Hall of Knowledge / The Temple of the Mean',
          'Scene 2: The Hall of Median',
          'Scene 3: The Chamber of the Mode'
        ]
      }
    ],
    task: {
      mode: 'discussion',
      title: 'Lesson Completion',
      prompt: 'Quest 3 is completed only after the final scene is reached.',
      submitLabel: 'Complete Lesson',
      fields: []
    },
    completionText:
      'Quest 3 complete. You finished the Royal Hall of Knowledge lesson and unlocked Quest 4.'
  },
  {
    id: 'quest-4',
    type: 'quest',
    order: 4,
    isGraded: true,
    title: 'THE SCHOOL OF TRUTH',
    pageTitle: 'THE SCHOOL OF TRUTH',
    subtitle: 'Compare the class scores carefully and decide which measure is fairest.',
    description: 'Use mean, median, and reflection to judge two classes fairly.',
    cardImage: QUEST_BANNERS.quest4,
    heroArtwork: [
      {
        src: STORY_ASSETS.wiseMean,
        alt: 'The Wise Mean guardian',
        className: 'quest-layout__art--wise-mean'
      },
      {
        src: STORY_ASSETS.kingAlt,
        alt: 'A prince standing in court',
        className: 'quest-layout__art--prince'
      }
    ],
    instruction:
      'Study the data carefully and answer the questions on your own.',
    storyLead: 'The wise mean says:',
    dialogues: [
      {
        speaker: 'The wise mean',
        text: 'Welcome, brave Data Explorer. Two classes stand before you, each claiming the title of "Best Class."'
      },
      {
        speaker: 'The wise mean',
        text: 'Observe their scores carefully. Some numbers are close together, while others are extreme.'
      },
      {
        speaker: 'The wise mean',
        text: 'Use your understanding of data wisely, for only the fairest measure can reveal the truth.'
      },
      {
        speaker: 'King',
        text: 'These classes both want the "Best Class Award." Who deserves it?'
      },
      {
        speaker: 'Student from Section Euclid',
        text: 'Our scores are close to each other.'
      },
      {
        speaker: 'Student from Section Pascal',
        text: 'We have very high scores!'
      },
      {
        speaker: 'King',
        text: 'Data Explorers, which measure will help me decide fairly?'
      }
    ],
    dataCards: [
      {
        title: 'Class Data',
        tone: 'secondary',
        items: [
          'Section Euclid: 85, 88, 90, 92, 9',
          'Section Pascal: 60, 75, 80, 95, 100'
        ]
      },
      {
        title: 'Tasks',
        tone: 'accent',
        items: [
          '1. What is the mean score of Section Euclid?',
          '2. What is the mean score of Section Pascal?',
          '3. What is the median score of Section Euclid?',
          '4. What is the median score of Section Pascal?',
          '5. Which measure best represents the performance of each class?'
        ]
      },
      {
        title: 'Reflection',
        tone: 'accent',
        items: ['Is average always fair?']
      }
    ],
    task: {
      mode: 'form',
      title: 'Task / Quiz',
      prompt: 'Solve the measures first, then explain which measure is fairest and why.',
      submitLabel: 'Submit Quest 4',
      fields: [
        {
          key: 'euclidMean',
          label: '1. Mean score of Section Euclid',
          type: 'text',
          placeholder: 'Enter the mean'
        },
        {
          key: 'pascalMean',
          label: '2. Mean score of Section Pascal',
          type: 'text',
          placeholder: 'Enter the mean'
        },
        {
          key: 'euclidMedian',
          label: '3. Median score of Section Euclid',
          type: 'text',
          placeholder: 'Enter the median'
        },
        {
          key: 'pascalMedian',
          label: '4. Median score of Section Pascal',
          type: 'text',
          placeholder: 'Enter the median'
        },
        {
          key: 'bestMeasure',
          label: '5. Which measure best represents the performance of each class?',
          type: 'textarea',
          placeholder: 'Explain which measure is fairest for Euclid and Pascal.'
        },
        {
          key: 'fairnessReflection',
          label: 'Reflection: Is average always fair?',
          type: 'textarea',
          placeholder: 'Write a short reflection here.'
        }
      ]
    },
    completionText:
      'Quest 4 complete. You found the correct means and medians, then used a fairer measure to judge the classes.'
  },
  {
    id: 'quest-5',
    type: 'quest',
    order: 5,
    isGraded: true,
    title: 'ENRICHMENT: THE FINAL QUEST',
    pageTitle: 'ENRICHMENT: THE FINAL QUEST',
    subtitle: 'Decide when to trust the mean, when to trust the median, and create your own example.',
    description: 'Interpret temperature data, invent a dataset, and reflect on choosing the right measure.',
    cardImage: QUEST_BANNERS.quest5,
    heroArtwork: [
      {
        src: STORY_ASSETS.wizard,
        alt: 'The wizard guide',
        className: 'quest-layout__art--wizard'
      },
      {
        src: STORY_ASSETS.repeatingMode,
        alt: 'The Repeating Mode guardian',
        className: 'quest-layout__art--mode'
      },
      {
        src: STORY_ASSETS.balancedMedian,
        alt: 'The Balanced Median guardian',
        className: 'quest-layout__art--median'
      }
    ],
    instruction:
      'Answer each question carefully, then submit your reasoning to unlock The Royal Trial.',
    storyLead: 'The king asks for one more act of data wisdom.',
    dialogues: [
      {
        speaker: 'King',
        text: 'The weather in our kingdom changes every day.'
      },
      {
        speaker: 'King',
        text: 'Data Explorers, help me understand the true temperature.'
      }
    ],
    dataCards: [
      {
        title: 'Question 1',
        tone: 'secondary',
        items: [
          'Daily temperature (deg C): 30, 31, 30, 32, 35',
          'Which measure best represents the data? Explain.'
        ]
      },
      {
        title: 'Question 2',
        tone: 'accent',
        items: [
          'Create your own dataset where:',
          'Mean is high',
          'Median is low'
        ]
      },
      {
        title: 'Question 3',
        tone: 'accent',
        items: [
          'Write a short reflection:',
          'When should we trust the mean?',
          'When should we trust the median?'
        ]
      }
    ],
    task: {
      mode: 'form',
      title: 'Task / Quiz',
      prompt: 'Use clear reasoning, provide your own dataset, and reflect on when each measure is useful.',
      submitLabel: 'Submit Quest 5',
      fields: [
        {
          key: 'temperatureMeasure',
          label: 'Question 1: Which measure best represents the temperature data?',
          type: 'radio',
          options: ['Mean', 'Median']
        },
        {
          key: 'temperatureExplanation',
          label: 'Question 1: Explain your answer',
          type: 'textarea',
          placeholder: 'Explain why that measure best represents the data.'
        },
        {
          key: 'customDataset',
          label: 'Question 2: Create your own dataset',
          type: 'text',
          placeholder: 'Example: 2, 2, 3, 100'
        },
        {
          key: 'trustMean',
          label: 'Question 3: When should we trust the mean?',
          type: 'textarea',
          placeholder: 'Write a short reflection.'
        },
        {
          key: 'trustMedian',
          label: 'Question 3: When should we trust the median?',
          type: 'textarea',
          placeholder: 'Write a short reflection.'
        }
      ]
    },
    completionText:
      'Quest 5 complete. You finished the enrichment challenge and unlocked The Royal Trial.'
  },
  {
    id: 'quest-6',
    type: 'quest',
    order: 6,
    isGraded: true,
    title: 'THE ROYAL TRIAL',
    pageTitle: 'THE ROYAL TRIAL',
    subtitle: 'Stand before the throne, answer with precision, and prove your mastery of mean, median, and mode.',
    description: 'Complete the final assessment on mean, median, and mode before the END QUEST opens.',
    cardImage: QUEST_BANNERS.quest6,
    heroArtwork: [
      {
        src: STORY_ASSETS.wiseMean,
        alt: 'The Wise Mean guardian',
        className: 'quest-layout__art--wise-mean'
      },
      {
        src: STORY_ASSETS.kingSword,
        alt: 'The king awaiting your defense',
        className: 'quest-layout__art--king'
      },
      {
        src: STORY_ASSETS.repeatingMode,
        alt: 'The Repeating Mode guardian',
        className: 'quest-layout__art--mode'
      }
    ],
    instruction:
      'Complete every assessment item carefully. Submit once to reveal your score, review the correct answers, and unlock the END QUEST.',
    storyLead: 'You must now defend the truth before the King.',
    dialogues: [
      {
        speaker: 'King',
        text: 'You have learned the secrets of Mean, Median, and Mode. Now prove your knowledge.'
      },
      {
        speaker: 'King',
        text: 'Read each challenge with care. The truth must be defended with correct reasoning.'
      },
      {
        speaker: 'You',
        text: 'I am ready to answer, Your Majesty.'
      }
    ],
    dataCards: [
      {
        title: 'Evaluating Learning',
        tone: 'secondary',
        items: [
          'Part 1: Multiple Choice',
          'Part 2: True or False',
          'Answer every question before you submit.'
        ]
      },
      {
        title: 'Royal Reminder',
        tone: 'accent',
        items: [
          'Mean uses all values.',
          'Median is the middle value after arranging the data.',
          'Mode is the value that appears most often.'
        ]
      }
    ],
    task: {
      mode: 'assessment',
      title: 'Evaluating Learning',
      prompt:
        'Read each statement carefully, answer all ten items, and submit to reveal your score and the correct answers.',
      introEyebrow: 'Before The Throne',
      introLines: [
        'You must now defend the truth before the King',
        'You have learned the secrets of Mean, Median, and Mode. Now prove your knowledge.'
      ],
      submitLabel: 'Submit Answers',
      passScore: 70,
      sections: ROYAL_TRIAL_SECTIONS,
      fields: ROYAL_TRIAL_FIELDS
    },
    completionText:
      'The Royal Trial is complete. Your assessment has been recorded and the END QUEST is now unlocked.'
  },
  {
    id: 'end-quest',
    type: 'ending',
    order: 7,
    title: 'END QUEST',
    pageTitle: 'END QUEST',
    subtitle: 'Bring the journey together and claim your final result.',
    description: 'Review your completed quests, celebrate your progress, and mark the journey as PASSED.',
    cardImage: QUEST_BANNERS.endQuest
  }
]

export const MAIN_QUESTS = QUESTS.filter((quest) => quest.type === 'quest')
export const GRADED_QUESTS = QUESTS.filter((quest) => quest.isGraded)

export function getQuestById(questId) {
  return QUESTS.find((quest) => quest.id === questId) || null
}

export function getNextQuest(questId) {
  const currentQuest = getQuestById(questId)

  if (!currentQuest || currentQuest.type !== 'quest') {
    return null
  }

  return MAIN_QUESTS.find((quest) => quest.order === currentQuest.order + 1) || null
}
