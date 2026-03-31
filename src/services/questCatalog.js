import { QUEST_BANNERS, STORY_ASSETS } from '@/data/storyArtwork'

function createDynamicTask(mode, submitLabel, extra = {}) {
  return {
    mode,
    title: mode === 'assessment' ? 'Assessment Activity' : 'Quest Activity',
    prompt: 'This activity loads its question content directly from Google Sheets.',
    submitLabel,
    ...extra
  }
}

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
      'Read the sales data of Merchant A and Merchant B carefully, then complete the Google Sheets-backed activity below.',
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
        title: 'Review Focus',
        tone: 'accent',
        items: [
          'Compare the averages carefully.',
          'Look for values that may distort the result.',
          'Use the quest activity panel below to submit your reasoning.'
        ]
      }
    ],
    task: createDynamicTask('form', 'Submit Quest 1'),
    completionText:
      'Quest 1 complete. Your Google Sheets-backed responses were saved and the next quest is now unlocked.'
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
      'Work with your group to examine the data provided, then answer the Google Sheets-backed activity in order.',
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
          'Two basketball teams claim superiority.',
          'Team Ginebra Scores: 20, 22, 18, 25, 15',
          'Team TNT Scores: 20, 20, 20, 20, 20'
        ]
      },
      {
        title: 'Review Focus',
        tone: 'accent',
        items: [
          'Compare center measures across both teams.',
          'Check consistency, not just totals.',
          'Use the question list below as the source of truth.'
        ]
      }
    ],
    task: createDynamicTask('form', 'Submit Quest 2'),
    completionText:
      'Quest 2 complete. Your Google Sheets-backed responses were saved and the next quest is now unlocked.'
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
      'Study the class data carefully, then answer the Google Sheets-backed activity below.',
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
        title: 'Review Focus',
        tone: 'accent',
        items: [
          'Compute the center measures for both sections.',
          'Compare fairness when an outlier is present.',
          'Use the activity panel below for the official question list.'
        ]
      }
    ],
    task: createDynamicTask('form', 'Submit Quest 4'),
    completionText:
      'Quest 4 complete. Your Google Sheets-backed responses were saved and the next quest is now unlocked.'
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
      'Answer each activity carefully, then submit your Google Sheets-backed responses to unlock The Royal Trial.',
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
        title: 'Temperature Data',
        tone: 'secondary',
        items: ['Daily temperature (deg C): 30, 31, 30, 32, 35']
      },
      {
        title: 'Creative Challenge',
        tone: 'accent',
        items: [
          'Create a dataset where the mean is high and the median is low.',
          'Reflect on when each center measure is trustworthy.'
        ]
      }
    ],
    task: createDynamicTask('form', 'Submit Quest 5'),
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
      'Complete every assessment item carefully. The questions, answer choices, and answer key are loaded from Google Sheets.',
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
        title: 'Assessment Flow',
        tone: 'secondary',
        items: [
          'The final trial content is grouped dynamically by Google Sheets section.',
          'Answer every required item before you submit.',
          'Review the sheet-provided feedback after scoring.'
        ]
      },
      {
        title: 'Reminder',
        tone: 'accent',
        items: [
          'Check each item carefully before submitting.',
          'Computed responses can accept math expressions when the sheet marks them as math-enabled.'
        ]
      }
    ],
    task: createDynamicTask('assessment', 'Submit Answers', {
      introEyebrow: 'Before The Throne',
      introLines: [
        'The final assessment is loaded from Google Sheets.',
        'Review each section carefully before you submit.'
      ],
      passScore: 70
    }),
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
