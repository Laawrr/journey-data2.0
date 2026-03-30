import { STORY_ASSETS } from '@/data/storyArtwork'

export const GUARDIANS = [
  {
    id: 'wise-mean',
    accent: 'mean',
    title: 'The Wise Mean',
    speaker: 'Guardian of Mean',
    emblem: 'AVG',
    crest: 'Scale Star',
    image: STORY_ASSETS.wiseMean,
    description: 'sees the average of all',
    detail: 'It listens to every value, adds them together, and shares them fairly across the set.',
    mantra: 'I see the whole set before I reveal the center.'
  },
  {
    id: 'balanced-median',
    accent: 'median',
    title: 'The Balanced Median',
    speaker: 'Guardian of Median',
    emblem: 'MID',
    crest: 'Center Pillar',
    image: STORY_ASSETS.balancedMedian,
    description: 'finds the middle with fairness',
    detail: 'It arranges the numbers with care and stands where the true middle remains balanced.',
    mantra: 'Order the path, then stand where the center is calm.'
  },
  {
    id: 'repeating-mode',
    accent: 'mode',
    title: 'The Repeating Mode',
    speaker: 'Guardian of Mode',
    emblem: 'ECO',
    crest: 'Echo Circle',
    image: STORY_ASSETS.repeatingMode,
    description: 'reveals what appears most often',
    detail: 'It notices the value that returns again and again until the pattern becomes clear.',
    mantra: 'When a value repeats, its echo becomes the clue.'
  }
]

export const GUARDIAN_MAP = Object.fromEntries(GUARDIANS.map((guardian) => [guardian.id, guardian]))

export function getGuardiansByIds(ids = []) {
  return ids.map((id) => GUARDIAN_MAP[id]).filter(Boolean)
}
