function createBaseQuests() {
  return {
    'quest-1': {
      started: false,
      completed: false,
      passed: false,
      attempts: 0,
      answer: '',
      startedAt: '',
      completedAt: ''
    },
    'quest-2': {
      started: false,
      completed: false,
      passed: false,
      attempts: 0,
      answer: '',
      startedAt: '',
      completedAt: ''
    },
    'quest-3': {
      started: false,
      completed: false,
      passed: false,
      attempts: 0,
      answer: '',
      startedAt: '',
      completedAt: ''
    },
    'quest-4': {
      started: false,
      completed: false,
      passed: false,
      attempts: 0,
      answer: '',
      startedAt: '',
      completedAt: ''
    },
    'quest-5': {
      started: false,
      completed: false,
      passed: false,
      attempts: 0,
      answer: '',
      startedAt: '',
      completedAt: ''
    },
    'quest-6': {
      started: false,
      completed: false,
      passed: false,
      attempts: 0,
      answer: '',
      startedAt: '',
      completedAt: ''
    },
    'end-quest': {
      started: false,
      completed: false,
      passed: false,
      attempts: 0,
      answer: '',
      startedAt: '',
      completedAt: ''
    }
  }
}

function buildPassedStudentAppState() {
  const quests = createBaseQuests()
  const completedAt = '2026-03-20T09:15:00.000Z'

  Object.keys(quests).forEach((questId) => {
    quests[questId] = {
      ...quests[questId],
      started: true,
      completed: true,
      passed: true,
      attempts: 1,
      answer: questId === 'end-quest' ? { finalStatus: 'PASSED' } : 'Completed demo response.',
      startedAt: completedAt,
      completedAt
    }
  })

  return {
    quests,
    overallStatus: 'PASSED',
    completedAt,
    lastUpdatedAt: completedAt,
    scores: {
      quest1Score: 100,
      quest2Score: 100,
      quest4Score: 100,
      quest5Score: 100,
      quest6Score: 100,
      totalScore: 100,
      passed: true,
      lastUpdated: completedAt
    },
    finalResult: {
      status: 'PASSED',
      awardedAt: completedAt,
      summary: {}
    }
  }
}

function buildInProgressStudentAppState() {
  const quests = createBaseQuests()

  quests['quest-1'] = {
    ...quests['quest-1'],
    started: true,
    completed: true,
    passed: true,
    attempts: 1,
    answer: {
      higherAverage: 'Merchant B'
    },
    startedAt: '2026-03-21T08:10:00.000Z',
    completedAt: '2026-03-21T08:26:00.000Z'
  }

  quests['quest-2'] = {
    ...quests['quest-2'],
    started: true,
    completed: true,
    passed: true,
    attempts: 1,
    answer: {
      consistentTeam: 'Team TNT'
    },
    startedAt: '2026-03-22T09:10:00.000Z',
    completedAt: '2026-03-22T09:40:00.000Z'
  }

  quests['quest-3'] = {
    ...quests['quest-3'],
    started: true,
    completed: false,
    passed: false,
    attempts: 1,
    answer: '',
    startedAt: '2026-03-24T07:10:00.000Z',
    completedAt: ''
  }

  return {
    quests,
    overallStatus: 'IN_PROGRESS',
    completedAt: '',
    lastUpdatedAt: '2026-03-24T07:20:00.000Z',
    scores: {
      quest1Score: 100,
      quest2Score: 100,
      quest4Score: 0,
      quest5Score: 0,
      quest6Score: 0,
      totalScore: 40,
      passed: false,
      lastUpdated: '2026-03-24T07:20:00.000Z'
    },
    finalResult: {
      status: 'NOT_PASSED',
      awardedAt: '',
      summary: {}
    }
  }
}

function buildEarlyStudentAppState() {
  const quests = createBaseQuests()

  quests['quest-1'] = {
    ...quests['quest-1'],
    started: true,
    completed: false,
    passed: false,
    attempts: 1,
    answer: {
      higherAverage: 'Merchant A'
    },
    startedAt: '2026-03-25T06:45:00.000Z',
    completedAt: ''
  }

  return {
    quests,
    overallStatus: 'IN_PROGRESS',
    completedAt: '',
    lastUpdatedAt: '2026-03-25T06:54:00.000Z',
    scores: {
      quest1Score: 0,
      quest2Score: 0,
      quest4Score: 0,
      quest5Score: 0,
      quest6Score: 0,
      totalScore: 0,
      passed: false,
      lastUpdated: '2026-03-25T06:54:00.000Z'
    },
    finalResult: {
      status: 'NOT_PASSED',
      awardedAt: '',
      summary: {}
    }
  }
}

export const DEMO_ADMIN_DATA = [
  {
    user: {
      userId: 'demo-student-001',
      id: 'demo-student-001',
      fullName: 'Aira Santos',
      email: 'aira.santos@example.com',
      section: 'Grade 8 - Section A',
      role: 'student',
      createdAt: '2026-03-10T08:00:00.000Z'
    },
    appState: buildPassedStudentAppState(),
    responses: [
      {
        userId: 'demo-student-001',
        questName: 'THE GATE OF CURIOSITY',
        question: 'higherAverage::Who may have the higher average?',
        answer: 'Merchant B',
        submittedAt: '2026-03-20T09:15:00.000Z'
      }
    ]
  },
  {
    user: {
      userId: 'demo-student-002',
      id: 'demo-student-002',
      fullName: 'Lian Mercado',
      email: 'lian.mercado@example.com',
      section: 'Grade 8 - Section B',
      role: 'student',
      createdAt: '2026-03-12T08:00:00.000Z'
    },
    appState: buildInProgressStudentAppState(),
    responses: [
      {
        userId: 'demo-student-002',
        questName: 'THE MARKETPLACE CHALLENGE',
        question: 'consistentTeam::Which team is more consistent?',
        answer: 'Team TNT',
        submittedAt: '2026-03-22T09:40:00.000Z'
      }
    ]
  },
  {
    user: {
      userId: 'demo-student-003',
      id: 'demo-student-003',
      fullName: 'Noel Ramirez',
      email: 'noel.ramirez@example.com',
      section: 'Grade 8 - Section A',
      role: 'student',
      createdAt: '2026-03-14T08:00:00.000Z'
    },
    appState: buildEarlyStudentAppState(),
    responses: []
  }
]
