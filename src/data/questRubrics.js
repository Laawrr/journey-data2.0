export const QUEST_RUBRICS = {
  'quest-1': {
    title: 'Rubric for The Gate of Curiosity',
    total: '/12 points',
    criteria: [
      {
        name: 'Analysis & Explanation',
        levels: [
          {
            label: 'Excellent',
            points: '4 pts',
            description:
              "Clearly explains Merchant B's claim using the data. Gives correct and clear reasons to support the answer."
          },
          {
            label: 'Developing',
            points: '3 pts',
            description:
              "Explains Merchant B's claim but some ideas may be unclear or missing details."
          },
          {
            label: 'Beginning',
            points: '2 pts',
            description:
              'Gives little explanation or shows misunderstanding of the data.'
          }
        ]
      },
      {
        name: 'Finding Misleading Data',
        levels: [
          {
            label: 'Excellent',
            points: '4 pts',
            description:
              'Correctly points out data that may mislead the king and explains why.'
          },
          {
            label: 'Developing',
            points: '3 pts',
            description:
              'Points out some misleading data but explanation may be incomplete.'
          },
          {
            label: 'Beginning',
            points: '2 pts',
            description:
              'Has difficulty finding misleading data or explanation is unclear.'
          }
        ]
      },
      {
        name: 'Clarity & Completeness',
        levels: [
          {
            label: 'Excellent',
            points: '4 pts',
            description:
              'Answer is clear, organized, and complete with enough details.'
          },
          {
            label: 'Developing',
            points: '3 pts',
            description:
              'Answer is understandable but may lack details or organization.'
          },
          {
            label: 'Beginning',
            points: '2 pts',
            description:
              'Answer is unclear, incomplete, or too short.'
          }
        ]
      }
    ]
  },
  'quest-6': {
    title: 'Rubric for Enrichment: The Final Quest',
    total: '/8 points',
    criteria: [
      {
        name: 'Understanding & Explanation',
        levels: [
          {
            label: 'Excellent',
            points: '4 pts',
            description:
              'Demonstrates a strong and accurate understanding of mean and median. Clearly explains why the chosen measure best represents the dataset using correct mathematical ideas and examples.'
          },
          {
            label: 'Developing',
            points: '3 pts',
            description:
              'Demonstrates partial understanding of mean and median. Explanation is somewhat clear but may contain minor errors, lack details, or incomplete reasoning.'
          },
          {
            label: 'Beginning',
            points: '2 pts',
            description:
              'Demonstrates limited understanding of mean and median. Explanation is unclear, inaccurate, or lacks supporting ideas.'
          }
        ]
      },
      {
        name: 'Clarity & Completeness',
        levels: [
          {
            label: 'Excellent',
            points: '4 pts',
            description:
              'Response is clear, well-organized, and complete. Ideas are easy to follow and supported with at least 2–3 meaningful sentences.'
          },
          {
            label: 'Developing',
            points: '3 pts',
            description:
              'Response is understandable but may lack organization, details, or complete explanations.'
          },
          {
            label: 'Beginning',
            points: '2 pts',
            description:
              'Response is difficult to understand, incomplete, or contains very limited information.'
          }
        ]
      }
    ]
  }
}

export function getQuestRubric(questId) {
  return QUEST_RUBRICS[String(questId || '').trim()] || null
}
