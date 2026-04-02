import { STORY_ASSETS } from '@/data/storyArtwork'

export const QUEST_THREE_SCENES = [
  {
    id: 'temple-of-the-mean',
    routeSlug: 'scene-1',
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
      title: 'Worked Example',
      prompt: 'Find the Mean of 70, 75, 80, 85, 90',
      steps: [
        {
          title: 'Step 1: Write the formula',
          lines: [
            {
              type: 'fraction',
              label: 'Mean',
              numerator: 'Sum of Values',
              denominator: 'Number of Values'
            }
          ]
        },
        {
          title: 'Step 2: Add all the values',
          lines: ['70 + 75 + 80 + 85 + 90']
        },
        {
          title: 'Step 3: Count the number of values',
          lines: ['There are 5 numbers']
        },
        {
          title: 'Step 4: Write as a fraction and solve',
          lines: [
            {
              type: 'fraction',
              label: 'Mean',
              numerator: '70 + 75 + 80 + 85 + 90',
              denominator: '5'
            },
            {
              type: 'fraction',
              prefix: '=',
              numerator: '400',
              denominator: '5'
            },
            '= 80'
          ]
        }
      ]
    },
    takeawayTitle: 'Lesson',
    takeawayLines: [
      'Mean uses all values in the dataset.',
      'It is affected by extreme numbers.',
      'One outlier can pull the mean away from the rest of the data.'
    ],
    interactive: {
      type: 'mean-lab',
      title: 'Interactive Mean Lab',
      description:
        'Drag the data points and watch how the average shifts whenever one value moves away from the rest.',
      focusNote:
        'Try pulling one point far to the right, then bring it back toward the group to see how the mean reacts.'
    }
  },
  {
    id: 'hall-of-median',
    routeSlug: 'scene-2',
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
    definitionBlocks: [
      {
        title: 'What is Median?',
        lines: [
          'The median is the middle value when data is arranged in order.',
          'For an odd number of values: it is the exact middle number.',
          'For an even number of values: it is the average of the two middle numbers.'
        ]
      }
    ],
    example: {
      title: 'Worked Example',
      prompt: 'Find the median of 10, 14, 16, 12, 100',
      steps: [
        {
          title: 'Step 1: Arrange the numbers in order',
          lines: ['10, 12, 14, 16, 100']
        },
        {
          title: 'Step 2: Count how many numbers there are',
          lines: ['There are 5 numbers']
        },
        {
          title: 'Step 3: Find the middle number',
          lines: [
            'Since there are 5 numbers (odd), the median is the middle number',
            '1st → 10',
            '2nd → 12',
            '3rd → 14 (middle)',
            '4th → 16',
            '5th → 100'
          ]
        },
        {
          title: 'Step 4: Identify the median',
          lines: ['Final Answer: 14']
        }
      ]
    },
    takeawayTitle: 'The Median Whispers',
    takeawayLines: [
      '"I am not shaken by the extremes."',
      'Median is helpful when the data contains an outlier.',
      'It shows the middle without letting one extreme value take control.'
    ],
    interactive: {
      type: 'median-lab',
      title: 'Interactive Median Lab',
      description:
        'Arrange and drag the values, then watch the ordered set reveal the middle number or middle pair.',
      focusNote:
        'Switch between odd and even sets, then drag the outer values and the middle values to see when the median changes.'
    }
  },
  {
    id: 'chamber-of-the-mode',
    routeSlug: 'scene-3',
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
    definitionBlocks: [
      {
        title: 'What is Mode?',
        lines: [
          'The mode is the value that occurs most frequently in a dataset.',
          'A dataset may have one mode, several modes, or none at all.'
        ]
      }
    ],
    example: {
      title: 'Worked Example',
      prompt: 'Find the Mode of 5, 7, 7, 8, 10',
      steps: [
        {
          title: 'Step 1: Arrange the numbers in order',
          lines: ['5, 7, 7, 8, 10']
        },
        {
          title: 'Step 2: Count how many times each number appears',
          lines: ['5 → 1 time', '7 → 2 times', '8 → 1 time', '10 → 1 time']
        },
        {
          title: 'Step 3: Identify the number that appears most often',
          lines: ['The number 7 appears the most (2 times)']
        },
        {
          title: 'Step 4: Write the answer',
          lines: ['Mode: 7']
        }
      ]
    },
    takeawayTitle: 'Closing Echo',
    takeawayLines: [
      'Mode is powerful when identifying trends and popularity.',
      '"Where numbers repeat, stories begin."',
      'Use mode when you want to know what happens most often.'
    ],
    interactive: {
      type: 'mode-lab',
      title: 'Interactive Mode Lab',
      description:
        'Drag the values until some numbers repeat, then watch the most frequent value rise as the mode.',
      focusNote:
        'Stack two or more points on the same number line position and compare the frequency chips below to spot the mode.'
    }
  }
]

const QUEST_THREE_SCENE_TOTAL = QUEST_THREE_SCENES.length

function clampSceneOrder(value) {
  const parsedValue = Number(value || 1)
  if (!Number.isFinite(parsedValue)) {
    return 1
  }

  return Math.min(QUEST_THREE_SCENE_TOTAL, Math.max(1, Math.round(parsedValue)))
}

function clampReadCount(value, isCompleted = false) {
  if (isCompleted) {
    return QUEST_THREE_SCENE_TOTAL
  }

  const parsedValue = Number(value || 0)
  if (!Number.isFinite(parsedValue)) {
    return 0
  }

  return Math.min(QUEST_THREE_SCENE_TOTAL - 1, Math.max(0, Math.round(parsedValue)))
}

export function getQuestThreeSceneByOrder(order) {
  return QUEST_THREE_SCENES.find((scene) => scene.order === clampSceneOrder(order)) || QUEST_THREE_SCENES[0]
}

export function getQuestThreeSceneBySlug(sceneSlug = '') {
  return QUEST_THREE_SCENES.find((scene) => scene.routeSlug === String(sceneSlug || '').trim()) || null
}

export function getQuestThreeSceneSlug(order) {
  return getQuestThreeSceneByOrder(order)?.routeSlug || QUEST_THREE_SCENES[0].routeSlug
}

export function getQuestThreeCurrentSceneOrder(savedAnswer = {}, isCompleted = false) {
  if (isCompleted) {
    return QUEST_THREE_SCENE_TOTAL
  }

  return clampSceneOrder(savedAnswer?.currentScene || 1)
}

export function getQuestThreeReadCount(savedAnswer = {}, isCompleted = false) {
  return clampReadCount(savedAnswer?.scenesRead || 0, isCompleted)
}

export function getQuestThreeAccessibleSceneOrder(savedAnswer = {}, isCompleted = false) {
  if (isCompleted) {
    return QUEST_THREE_SCENE_TOTAL
  }

  const currentSceneOrder = getQuestThreeCurrentSceneOrder(savedAnswer, false)
  const readCount = getQuestThreeReadCount(savedAnswer, false)

  return Math.min(QUEST_THREE_SCENE_TOTAL, Math.max(1, currentSceneOrder, readCount + 1))
}
