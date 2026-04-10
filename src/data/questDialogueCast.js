import { STORY_ASSETS } from '@/data/storyArtwork'

const DIALOGUE_CAST = {
  king: {
    avatarSrc: STORY_ASSETS.kingSword,
    tone: 'royal',
    align: 'right',
    role: 'Royal Judge'
  },
  'merchant a': {
    avatarSrc: STORY_ASSETS.merchantA,
    tone: 'merchant',
    align: 'left',
    role: 'Merchant'
  },
  'merchant b': {
    avatarSrc: STORY_ASSETS.merchantB,
    tone: 'merchant',
    align: 'right',
    role: 'Merchant'
  },
  'team ginebra captain': {
    avatarSrc: STORY_ASSETS.teamA,
    tone: 'team',
    align: 'left',
    role: 'Team Captain'
  },
  'team tnt captain': {
    avatarSrc: STORY_ASSETS.teamB,
    tone: 'team',
    align: 'right',
    role: 'Team Captain'
  },
  guide: {
    avatarSrc: STORY_ASSETS.wizard,
    tone: 'guide',
    align: 'left',
    role: 'Guide'
  },
  'the wise mean': {
    avatarSrc: STORY_ASSETS.wiseMean,
    tone: 'guardian',
    align: 'left',
    role: 'Guardian'
  },
  'wise mean': {
    avatarSrc: '/story-assets/wiseman.png',
    tone: 'guardian',
    align: 'left',
    role: 'Guardian'
  },
  'section euclid': {
    avatarSrc: '/story-assets/section euclid.png',
    tone: 'student',
    align: 'left',
    role: 'Class Section'
  },
  'section emerald': {
    avatarSrc: '/story-assets/section euclid.png',
    tone: 'student',
    align: 'left',
    role: 'Class Section'
  },
  'section pascal': {
    avatarSrc: '/story-assets/section pascal.png',
    tone: 'student',
    align: 'right',
    role: 'Class Section'
  },
  'student from section euclid': {
    avatarSrc: '/story-assets/section euclid.png',
    tone: 'student',
    align: 'left',
    role: 'Student'
  },
  'student from section pascal': {
    avatarSrc: '/story-assets/section pascal.png',
    tone: 'student',
    align: 'right',
    role: 'Student'
  },
  you: {
    avatarSrc: '/story-assets/me.png',
    tone: 'player',
    align: 'right',
    role: 'Data Explorer'
  }
}

function normalizeSpeaker(value) {
  return String(value || '').trim().toLowerCase()
}

export function getDialoguePresentation(item, index = 0) {
  const normalizedSpeaker = normalizeSpeaker(item?.speaker)
  const castMember = DIALOGUE_CAST[normalizedSpeaker]

  return {
    ...item,
    avatarSrc: castMember?.avatarSrc || STORY_ASSETS.ring,
    tone: castMember?.tone || 'default',
    align: castMember?.align || (index % 2 === 0 ? 'left' : 'right'),
    role: castMember?.role || 'Quest Speaker'
  }
}

export function getQuestCast(dialogues = []) {
  const seen = new Set()

  return dialogues
    .map((item, index) => getDialoguePresentation(item, index))
    .filter((item) => {
      const key = normalizeSpeaker(item.speaker)

      if (!key || seen.has(key)) {
        return false
      }

      seen.add(key)
      return true
    })
}
