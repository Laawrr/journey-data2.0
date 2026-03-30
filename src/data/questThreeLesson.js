import { STORY_ASSETS } from '@/data/storyArtwork'

export const QUEST_THREE_SCENES = [
  {
    id: 'temple-of-the-mean',
    order: 1,
    eyebrow: 'The Royal Hall of Knowledge',
    kicker: 'STATION 3: THE GATE OF CURIOSITY',
    title: 'The Temple of the Mean',
    speaker: 'Wise Mean',
    tone: 'mean',
    portrait: STORY_ASSETS.wiseMean,
    portraitAlt: 'The Wise Mean guardian',
    portraitClass: 'quest-three__portrait--mean',
    intro: 'Inside the temple, the Wise Mean stands before a glowing number line.',
    dialogue: [
      'Wise Mean says:',
      '"I consider all numbers equally."',
      '"The mean is the average of all values in a dataset."'
    ],
    conceptTitle: 'Formula',
    formula: {
      label: 'Mean',
      numerator: 'Sum of Values',
      denominator: 'Number of Values'
    },
    example: {
      title: 'Example',
      data: '70, 75, 80, 85, 90',
      label: 'Solution',
      expression: {
        label: 'Mean',
        numerator: '70 + 75 + 80 + 85 + 90',
        denominator: '5'
      },
      result: '80'
    },
    takeawayTitle: 'Lesson',
    takeawayLines: [
      'Mean uses all values in the dataset.',
      'It is affected by extreme numbers.',
      'One outlier can pull the mean away from the rest of the data.'
    ]
  },
  {
    id: 'hall-of-median',
    order: 2,
    eyebrow: 'The Royal Hall of Knowledge',
    kicker: 'STATION 3: THE GATE OF CURIOSITY',
    title: 'The Hall of Median',
    speaker: 'Balanced Median',
    tone: 'median',
    portrait: STORY_ASSETS.balancedMedian,
    portraitAlt: 'The Balanced Median guardian',
    portraitClass: 'quest-three__portrait--median',
    intro: 'The guardian of the center waits in the Hall of Median.',
    dialogue: [
      'Balanced Median says:',
      '"Arrange your numbers, and I will show you the center."',
      '"I stay calm even when one value becomes extreme."'
    ],
    conceptTitle: 'You Learn',
    conceptLines: [
      'The median is the middle value when data is arranged in order.',
      'For an odd number of values: it is the exact middle number.',
      'For an even number of values: it is the average of the two middle numbers.'
    ],
    example: {
      title: 'Example',
      data: '10, 12, 14, 16, 100',
      label: 'Median',
      result: '14'
    },
    takeawayTitle: 'The Median Whispers',
    takeawayLines: [
      '"I am not shaken by the extremes."',
      'Median is helpful when the data contains an outlier.',
      'It shows the middle without letting one extreme value take control.'
    ]
  },
  {
    id: 'chamber-of-the-mode',
    order: 3,
    eyebrow: 'The Royal Hall of Knowledge',
    kicker: 'STATION 3: THE GATE OF CURIOSITY',
    title: 'The Chamber of the Mode',
    speaker: 'Repeating Mode',
    tone: 'mode',
    portrait: STORY_ASSETS.repeatingMode,
    portraitAlt: 'The Repeating Mode guardian',
    portraitClass: 'quest-three__portrait--mode',
    intro: 'A repeating echo leads you into the final chamber.',
    dialogue: [
      'Repeating Mode echoes:',
      '"I reveal what happens most often."',
      '"Listen for the value that keeps returning."'
    ],
    conceptTitle: 'You Learn',
    conceptLines: [
      'The mode is the value that occurs most frequently in a dataset.',
      'A dataset may have one mode, several modes, or none at all.'
    ],
    example: {
      title: 'Example',
      dataRows: ['5, 7, 7, 8, 10  -> Mode: 7', '2, 3, 3, 4, 5, 5, 5, 6  -> Mode: 5'],
      label: 'Patterns'
    },
    takeawayTitle: 'Closing Echo',
    takeawayLines: [
      'Mode is powerful when identifying trends and popularity.',
      '"Where numbers repeat, stories begin."',
      'Use mode when you want to know what happens most often.'
    ]
  }
]
