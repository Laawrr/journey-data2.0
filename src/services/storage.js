const APP_PREFIX = 'journey-data-2.0'

export const storageKeys = {
  session: `${APP_PREFIX}:session`,
  localUsers: `${APP_PREFIX}:local-users`,
  introSeen(identity) {
    return `${APP_PREFIX}:intro-seen:${String(identity).trim().toLowerCase()}`
  },
  adminCache(scope, qualifier = 'global') {
    return `${APP_PREFIX}:admin:${String(scope).trim().toLowerCase()}:${String(qualifier).trim().toLowerCase()}`
  },
  progress(email) {
    return `${APP_PREFIX}:progress:${String(email).trim().toLowerCase()}`
  },
  questData(email) {
    return `${APP_PREFIX}:quest-data:${String(email).trim().toLowerCase()}`
  },
  summary(email) {
    return `${APP_PREFIX}:summary:${String(email).trim().toLowerCase()}`
  },
  pendingSync(email) {
    return `${APP_PREFIX}:pending-sync:${String(email).trim().toLowerCase()}`
  }
}

export function getJson(key, fallback = null) {
  try {
    const rawValue = localStorage.getItem(key)
    return rawValue ? JSON.parse(rawValue) : fallback
  } catch (error) {
    console.error(`Unable to read localStorage key "${key}".`, error)
    return fallback
  }
}

export function setJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`Unable to write localStorage key "${key}".`, error)
    return false
  }
}

export function removeValue(key) {
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error(`Unable to remove localStorage key "${key}".`, error)
  }
}
