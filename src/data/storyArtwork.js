export const STORY_ASSETS = {
  balancedMedian: '/story-assets/balanced_median.png',
  castle: '/story-assets/castle.png',
  clouds: '/story-assets/clouds.png',
  king: '/story-assets/king.png',
  kingAlt: '/story-assets/king2.0.png',
  knight: '/story-assets/kinght.png',
  kingSword: '/story-assets/king_sword.png',
  merchantA: '/story-assets/merchant_a.png',
  merchantB: '/story-assets/merchant_b.png',
  repeatingMode: '/story-assets/repeating_mode.png',
  ring: '/story-assets/ring.png',
  teamA: '/story-assets/team_a.png',
  teamB: '/story-assets/team_b.png',
  wiseMean: '/story-assets/wise_mean.png',
  wizard: '/story-assets/wizard.png'
}

export const QUEST_BANNERS = {
  quest1: '/quest-banners/quest1_banner.png',
  quest2: '/story-assets/thecourtofcomparison.png',
  quest3: '/quest-banners/quest3_banner.png',
  quest4: '/quest-banners/quest4_banner.png',
  quest5: '/quest-banners/quest5_banner.png',
  quest6: '/quest-banners/quest6_banner.png',
  endQuest: '/quest-banners/end_banner.png'
}

export const INTRO_SCENES = {
  welcome: [
    {
      src: STORY_ASSETS.clouds,
      alt: '',
      className: 'presentation-slide__scene-image--clouds'
    },
    {
      src: STORY_ASSETS.castle,
      alt: 'Castle of the Kingdom of Numeria',
      className: 'presentation-slide__scene-image--castle'
    },
    {
      src: STORY_ASSETS.kingSword,
      alt: 'The king of Numeria',
      className: 'presentation-slide__scene-image--king'
    },
    {
      src: STORY_ASSETS.knight,
      alt: 'A royal knight',
      className: 'presentation-slide__scene-image--knight'
    },
    {
      src: STORY_ASSETS.balancedMedian,
      alt: 'The Balanced Median guardian',
      className: 'presentation-slide__scene-image--guardian-left'
    },
    {
      src: STORY_ASSETS.repeatingMode,
      alt: 'The Repeating Mode guardian',
      className: 'presentation-slide__scene-image--guardian-center'
    },
    {
      src: STORY_ASSETS.wiseMean,
      alt: 'The Wise Mean guardian',
      className: 'presentation-slide__scene-image--guardian-right'
    }
  ],
  finalCall: [
    {
      src: STORY_ASSETS.clouds,
      alt: '',
      className: 'presentation-slide__scene-image--clouds presentation-slide__scene-image--cta-clouds'
    },
    {
      src: STORY_ASSETS.castle,
      alt: 'Castle gate ready for the quest',
      className: 'presentation-slide__scene-image--castle presentation-slide__scene-image--cta-castle'
    }
  ]
}
