import { QUEST_BANNERS, STORY_ASSETS } from '@/data/storyArtwork'

function createDynamicTask(mode, submitLabel, extra = {}) {
  return {
    mode,
    title: mode === 'assessment' ? 'Final Chapter Check' : 'Story Task',
    prompt: mode === 'assessment' ? 'Finish each part of the final check.' : 'Answer each question.',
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
    title: 'The Gate of Curiosity',
    pageTitle: 'The Gate of Curiosity',
    chapterTag: 'Story Scene',
    subtitle: 'Two rice sellers make two different claims.',
    description: 'The King asks the Data Explorers to decide fairly.',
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
    showGuideCard: false,
    storyLead: 'The Gate of Curiosity',
    storyNote: 'The King listens to both sellers before he decides.',
    dataTitle: 'Sales Data',
    dialogues: [
      {
        speaker: 'King',
        text: 'I have called two rice sellers from the palengke.'
      },
      {
        speaker: 'Merchant A',
        text: 'My sales are steady every day.'
      },
      {
        speaker: 'Merchant B',
        text: 'My average is higher.'
      },
      {
        speaker: 'King',
        text: 'Data Explorers, help me decide who is telling the truth.'
      }
    ],
    dataCards: [
      {
        title: 'Rice Seller Records',
        tone: 'secondary',
        items: [
          'Merchant A: 500, 550, 600, 650, 700',
          'Merchant B: 300, 500, 550, 600, 1200'
        ]
      }
    ],
    task: createDynamicTask('form', 'Finish Chapter 1', {
      title: 'Story Task',
      prompt: 'Open the task when you are ready.',
      launcherSubtitle: 'Open the task when you are ready.',
      launcherReminder: ''
    }),
    completionText: 'Chapter 1 complete. You found what the mean was hiding.'
  },
  {
    id: 'quest-2',
    type: 'quest',
    order: 2,
    isGraded: true,
    title: 'The Marketplace Challenge',
    pageTitle: 'The Marketplace Challenge',
    chapterTag: 'Story Scene',
    subtitle: 'Two teams make two different claims.',
    description: 'The King asks the Data Explorers to decide using data.',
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
    showGuideCard: false,
    storyLead: 'The Marketplace Challenge',
    storyNote: 'The King asks both teams to prove their claim with data.',
    dataTitle: 'Team Scores',
    dialogues: [
      {
        speaker: 'King',
        text: 'The Data Explorers are divided into teams.'
      },
      {
        speaker: 'Team Ginebra Captain',
        text: 'We can score high points.'
      },
      {
        speaker: 'Team TNT Captain',
        text: 'We are consistent.'
      },
      {
        speaker: 'King',
        text: 'Use the data to decide which team is telling the truth.'
      }
    ],
    dataCards: [
      {
        title: 'Basketball Scores',
        tone: 'secondary',
        items: [
          'Team Ginebra Scores: 20, 22, 18, 25, 15',
          'Team TNT Scores: 20, 20, 20, 20, 20'
        ]
      }
    ],
    task: createDynamicTask('form', 'Finish Chapter 2', {
      title: 'Story Task',
      prompt: 'Open the task when you are ready.',
      launcherSubtitle: 'Open the task when you are ready.',
      launcherReminder: ''
    }),
    completionText: 'Chapter 2 complete. You found the steadier team.'
  },
  {
    id: 'quest-3',
    type: 'quest',
    order: 3,
    title: 'THE ROYAL HALL OF KNOWLEDGE',
    pageTitle: 'Chapter 3: The Royal Hall of Knowledge',
    chapterTag: 'Learning Chapter',
    subtitle: 'Walk through three halls and learn mean, median, and mode step by step.',
    description: 'Read each hall in order. Finish the last hall to open the next quest.',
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
    instruction: 'Read Scene 1, 2, and 3 in order. Use Next to move ahead.',
    guideTitle: 'Chapter Path',
    flowSteps: ['Read Scene 1.', 'Read Scene 2.', 'Finish Scene 3 to clear the chapter.'],
    storyLead: 'The Royal Hall of Knowledge',
    dialogues: [
      {
        speaker: 'Guide',
        text: 'Walk through the three halls and learn the center of data.'
      }
    ],
    dataCards: [
      {
        title: 'Hall Map',
        tone: 'secondary',
        items: [
          'Scene 1: The Temple of the Mean',
          'Scene 2: The Hall of Median',
          'Scene 3: The Chamber of the Mode'
        ]
      }
    ],
    task: {
      mode: 'discussion',
      title: 'Finish the Chapter',
      prompt: 'This chapter ends after the last hall.',
      submitLabel: 'Finish Chapter 3',
      fields: []
    },
    completionText: 'Chapter 3 complete. The next part of the journey is open.'
  },
  {
    id: 'quest-4',
    type: 'quest',
    order: 4,
    isGraded: true,
    title: 'The School of Truth',
    pageTitle: 'The School of Truth',
    chapterTag: 'Story Scene',
    subtitle: 'Two classes want the Best Class Award.',
    description: 'The King asks which measure will help him decide fairly.',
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
    showGuideCard: false,
    storyLead: 'The School of Truth',
    storyNote: 'The Wise Mean welcomes the Data Explorer into the hall.',
    dataTitle: 'Class Scores',
    dataHint:
      'Study the data carefully and answer the questions on your own. Determine which measure best represents the data and explain your reasoning clearly in a few sentences.',
    dialogues: [
      {
        speaker: 'Wise Mean',
        text: 'Welcome, Data Explorer.'
      },
      {
        speaker: 'Wise Mean',
        text: 'Two classes both want the Best Class Award.'
      },
      {
        speaker: 'Section Euclid',
        text: 'Our scores stay close to each other.'
      },
      {
        speaker: 'Section Pascal',
        text: 'We have very high scores.'
      },
      {
        speaker: 'King',
        text: 'Which measure will help me decide fairly?'
      }
    ],
    dataCards: [
      {
        title: 'Class Records',
        tone: 'secondary',
        items: [
          'Section Euclid: 85, 88, 90, 92, 9',
          'Section Pascal: 60, 75, 80, 95, 100'
        ]
      }
    ],
    task: createDynamicTask('form', 'Finish Chapter 4', {
      title: 'Story Task',
      prompt: 'Open the task when you are ready.',
      launcherSubtitle: 'Open the task when you are ready.',
      launcherReminder: ''
    }),
    completionText: 'Chapter 4 complete. You chose the fairest measure.'
  },
  {
    id: 'quest-5',
    type: 'quest',
    order: 5,
    isGraded: true,
    title: 'Enrichment: The Final Quest',
    pageTitle: 'Enrichment: The Final Quest',
    chapterTag: 'Story Scene',
    subtitle: 'The King asks about the true temperature.',
    description: 'The Data Explorers study one weather record.',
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
    showGuideCard: false,
    storyLead: 'Enrichment: The Final Quest',
    storyNote: 'The King asks the Data Explorers to study the weather.',
    dataTitle: 'Temperature Data',
    dialogues: [
      {
        speaker: 'King',
        text: 'The weather in our kingdom changes each day.'
      },
      {
        speaker: 'King',
        text: 'Data Explorers, help me understand the true temperature.'
      }
    ],
    dataCards: [
      {
        title: 'Weather Record',
        tone: 'secondary',
        items: ['Daily temperature (deg C): 30, 31, 30, 32, 35']
      }
    ],
    task: createDynamicTask('form', 'Finish Chapter 5', {
      title: 'Story Task',
      prompt: 'Open the task when you are ready.',
      launcherSubtitle: 'Open the task when you are ready.',
      launcherReminder: ''
    }),
    completionText: 'Chapter 5 complete. You are ready for the Royal Trial.'
  },
  {
    id: 'quest-6',
    type: 'quest',
    order: 6,
    isGraded: true,
    title: 'THE ROYAL TRIAL',
    pageTitle: 'Chapter 6: The Royal Trial',
    chapterTag: 'Final Chapter',
    subtitle: 'Finish the final chapter check and show what you learned.',
    description: 'Answer the last tasks on mean, median, and mode.',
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
    instruction: 'Read the short scene. Then finish each part of the final check.',
    guideTitle: 'Chapter Path',
    flowSteps: ['Read the final scene.', 'Work through each part.', 'Submit when every step is done.'],
    storyLead: 'You now stand before the King.',
    storyHint: 'Read the final scene before you begin.',
    dataTitle: 'Final check notes',
    dataHint: 'Use these notes while you work.',
    dialogues: [
      {
        speaker: 'King',
        text: 'You have learned mean, median, and mode. Now show what you know.'
      },
      {
        speaker: 'King',
        text: 'Read each step with care.'
      },
      {
        speaker: 'You',
        text: 'I am ready to answer, Your Majesty.'
      }
    ],
    dataCards: [
      {
        title: 'Final Check Notes',
        tone: 'secondary',
        items: [
          'The final check is split into parts.',
          'Answer every required step.',
          'Read the notes after scoring.'
        ]
      },
      {
        title: 'What to Notice',
        tone: 'accent',
        items: [
          'Take your time.',
          'Some math answers can use math expressions.',
          'Check your work before you submit.'
        ]
      }
    ],
    task: createDynamicTask('assessment', 'Finish Chapter 6', {
      title: 'Final Chapter Check',
      prompt: 'Finish each part of the final check.',
      introEyebrow: 'Before the Throne',
      introLines: [
        'Read each part with care.',
        'Finish every required step before you submit.'
      ],
      passScore: 70
    }),
    completionText: 'Chapter 6 complete. END QUEST is now open.'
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
