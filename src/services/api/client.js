const API_BASE_URL =
  import.meta.env.VITE_API_URL?.trim() || import.meta.env.VITE_GAS_WEB_APP_URL?.trim() || ''

export function getApiBaseUrl() {
  return API_BASE_URL
}

export function isBackendConfigured() {
  return Boolean(API_BASE_URL)
}

export async function requestAction(action, payload = {}, requestOptions = {}) {
  if (!API_BASE_URL) {
    const error = new Error('Google Apps Script URL is not configured.')
    error.code = 'BACKEND_NOT_CONFIGURED'
    throw error
  }

  const { keepalive = false, signal } = requestOptions || {}
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: JSON.stringify({
      action,
      ...payload
    }),
    keepalive,
    signal
  })

  const responseText = await response.text()
  let data = {}

  try {
    data = responseText ? JSON.parse(responseText) : {}
  } catch (error) {
    throw new Error('Received an invalid response from Google Apps Script.')
  }

  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'Google Apps Script request failed.')
  }

  return data
}
