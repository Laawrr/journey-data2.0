import { GUARDIANS } from '@/data/guardians'
import { INTRO_SCENES } from '@/data/storyArtwork'

const ALL_GUARDIAN_IDS = GUARDIANS.map((guardian) => guardian.id)

export const INTRO_SLIDES = [
  {
    id: 'title-reveal',
    progressLabel: 'Opening',
    variant: 'title',
    backgroundImage: '/introbackground.png',
    eyebrow: 'Opening Chapter',
    title: 'The Journey of the Center of Data',
    subtitle: 'Determine measure of central tendency of ungrouped data and draw conclusions  from statistical data using the measures of central tendency.',
    byline: '',
    authors: [
      'Jehnelyn Clare D. Solante',
      'Maria Ericka Villadolid',
      'Juleahna Dayaganon'
    ],
    narrationText:
      'The Journey of the Center of Data. Drawing Conclusions Using Measures of Central Tendency. Jehnelyn Clare D. Solante, Maria Ericka Villadolid, and Juleahna Dayaganon.',
    soundSequence: [
      { name: 'reveal', delay: 280 },
      { name: 'guardian', delay: 1360 }
    ],
    musicLevel: 'soft'
  },
  {
    id: 'welcome-numeria',
    progressLabel: 'Story',
    variant: 'story',
    eyebrow: 'Kingdom of Numeria',
    title: 'Welcome to KINGDOM OF NUMERIA',
    dialogue: [
      {
        speaker: 'Narrator',
        text: 'In the Kingdom of Numeria, the villagers are confused.',
        variant: 'narrator',
        emphasis: true,
        typewriter: true
      },
      {
        speaker: 'Narrator',
        text: 'Two schools claim they are the "Best Performing School."',
        variant: 'narrator'
      },
      {
        speaker: 'Narrator',
        text: 'Two stores argue about who earns more.',
        variant: 'narrator'
      },
      {
        speaker: 'Narrator',
        text: 'Two basketball teams say they are more consistent.',
        variant: 'narrator'
      }
    ],
    quote: {
      speaker: 'The King',
      text: '"Only those who can find the TRUE CENTER of the data shall reveal the truth."',
      variant: 'royal',
      emphasis: true,
      typewriter: true
    },
    closingLines: [
      'You and your team are chosen as Data Explorers.',
      'Discover the three Guardians of the Center.'
    ],
    sceneArtwork: INTRO_SCENES.welcome,
    guardianIds: ALL_GUARDIAN_IDS,
    narrationText:
      'Welcome to Kingdom of Numeria. In the Kingdom of Numeria, the villagers are confused. Two schools claim they are the best performing school. Two stores argue about who earns more. Two basketball teams say they are more consistent. The King announces: Only those who can find the true center of the data shall reveal the truth. You and your team are chosen as Data Explorers. Discover the three Guardians of the Center: The Wise Mean, The Balanced Median, and The Repeating Mode.',
    soundSequence: [
      { name: 'reveal', delay: 240 },
      { name: 'reveal', delay: 920 },
      { name: 'guardian', delay: 1680 }
    ],
    musicLevel: 'soft'
  },
  {
    id: 'standards',
    progressLabel: 'Standards',
    variant: 'standards',
    eyebrow: 'Lesson Foundation',
    title: 'Standards and Competencies',
    sections: [
      {
        label: 'CONTENT STANDARD',
        text: 'Learners demonstrate understanding of measures of central tendency of ungrouped data.'
      },
      {
        label: 'PERFORMANCE STANDARD',
        text: 'Determine measures of central tendency of ungrouped data and use the measures to draw conclusions.'
      },
      {
        label: 'LEARNING COMPETENCY',
        text: 'Draw conclusions from statistical data using the measures of central tendency.'
      }
    ],
    narrationText:
      'Content Standard: Learners demonstrate understanding of measures of central tendency of ungrouped data. Performance Standard: Determine measures of central tendency of ungrouped data and use the measures to draw conclusions. Learning Competency: Draw conclusions from statistical data using the measures of central tendency.',
    soundSequence: [{ name: 'reveal', delay: 680 }],
    musicLevel: 'soft'
  },
  {
    id: 'objectives',
    progressLabel: 'Objectives',
    variant: 'objectives',
    eyebrow: 'Quest Objectives',
    title: 'OBJECTIVES',
    objectives: [
      {
        title: 'Cognitive',
        text: 'Compute the mean, median, and mode accurately and compare datasets to draw meaningful conclusions.'
      },
      {
        title: 'Affective',
        text: 'Value fairness and accuracy when interpreting and presenting data.'
      },
      {
        title: 'Psychomotor',
        text: 'Organize data systematically, perform correct computations, and collaborate effectively in solving real-world problems.'
      }
    ],
    narrationText:
      'Objectives. Cognitive: Compute the mean, median, and mode accurately and compare datasets to draw meaningful conclusions. Affective: Value fairness and accuracy when interpreting and presenting data. Psychomotor: Organize data systematically, perform correct computations, and collaborate effectively in solving real-world problems.',
    soundSequence: [{ name: 'reveal', delay: 760 }],
    musicLevel: 'soft'
  },
  {
    id: 'final-call',
    progressLabel: 'Begin Quest',
    variant: 'cta',
    eyebrow: 'Final Call',
    title: 'Ready To Begin Your Quest?',
    supportingText: 'The guardians are ready. Step through the gate and begin your learning adventure.',
    buttonLabel: 'Start Quest',
    sceneArtwork: INTRO_SCENES.finalCall,
    guardianIds: ALL_GUARDIAN_IDS,
    narrationText:
      'Ready to begin your quest? The guardians are ready. Step through the gate and begin your learning adventure.',
    soundSequence: [
      { name: 'reveal', delay: 260 },
      { name: 'guardian', delay: 860 }
    ],
    musicLevel: 'lift'
  }
]
