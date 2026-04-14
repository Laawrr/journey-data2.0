import { QUEST_BANNERS } from '@/data/storyArtwork'

export const QUESTS = [
  {
    id: 'quest-1',
    type: 'quest',
    order: 1,
    isGraded: true,
    title: 'The Gate of Curiosity',
    description: 'The King asks the Data Explorers to decide fairly.',
    cardImage: QUEST_BANNERS.quest1
  },
  {
    id: 'quest-2',
    type: 'quest',
    order: 2,
    isGraded: true,
    title: 'The Marketplace Challenge',
    description: 'The King asks the Data Explorers to decide using data.',
    cardImage: QUEST_BANNERS.quest2
  },
  {
    id: 'quest-3',
    type: 'quest',
    order: 3,
    isGraded: false,
    title: 'THE ROYAL HALL OF KNOWLEDGE',
    description: 'Read each hall in order. Finish the last hall to open the next quest.',
    cardImage: QUEST_BANNERS.quest3
  },
  {
    id: 'quest-4',
    type: 'quest',
    order: 4,
    isGraded: true,
    title: 'The School of Truth',
    description: 'The King asks which measure will help him decide fairly.',
    cardImage: QUEST_BANNERS.quest4
  },
  {
    id: 'quest-5',
    type: 'quest',
    order: 5,
    isGraded: true,
    title: 'THE ROYAL TRIAL',
    description: 'Answer the tasks on mean, median, and mode.',
    cardImage: QUEST_BANNERS.quest6
  },
  {
    id: 'quest-6',
    type: 'quest',
    order: 6,
    isGraded: true,
    title: 'Enrichment: The Final Quest',
    description: 'The Data Explorers study one weather record.',
    cardImage: QUEST_BANNERS.quest5
  },
  {
    id: 'end-quest',
    type: 'ending',
    order: 7,
    isGraded: false,
    title: 'END QUEST',
    description: 'Review your completed quests, celebrate your progress, and mark the journey as PASSED.',
    cardImage: QUEST_BANNERS.endQuest
  }
]

export const MAIN_QUESTS = QUESTS.filter((quest) => quest.type === 'quest')

export function getQuestMetaById(questId) {
  return QUESTS.find((quest) => quest.id === questId) || null
}
