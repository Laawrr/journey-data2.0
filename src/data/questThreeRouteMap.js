export const QUEST_THREE_ROUTE_SCENES = [
  {
    order: 1,
    routeSlug: 'scene-1'
  },
  {
    order: 2,
    routeSlug: 'scene-2'
  },
  {
    order: 3,
    routeSlug: 'scene-3'
  }
]

export const QUEST_THREE_SCENE_TOTAL = QUEST_THREE_ROUTE_SCENES.length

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

export function getQuestThreeSceneBySlug(sceneSlug = '') {
  return (
    QUEST_THREE_ROUTE_SCENES.find((scene) => scene.routeSlug === String(sceneSlug || '').trim()) || null
  )
}

export function getQuestThreeSceneSlug(order) {
  return (
    QUEST_THREE_ROUTE_SCENES.find((scene) => scene.order === clampSceneOrder(order))?.routeSlug ||
    QUEST_THREE_ROUTE_SCENES[0].routeSlug
  )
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
