export function validateRequired(value, label) {
  if (!String(value || '').trim()) {
    return `${label} is required.`
  }

  return ''
}

export function validateEmail(value) {
  const requiredMessage = validateRequired(value, 'Email')
  if (requiredMessage) {
    return requiredMessage
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailPattern.test(String(value).trim()) ? '' : 'Enter a valid email address.'
}

export function validatePassword(value) {
  const requiredMessage = validateRequired(value, 'Password')
  if (requiredMessage) {
    return requiredMessage
  }

  return String(value).length >= 6 ? '' : 'Password must be at least 6 characters.'
}

export function validateName(value) {
  const requiredMessage = validateRequired(value, 'Full name')
  if (requiredMessage) {
    return requiredMessage
  }

  return String(value).trim().length >= 3 ? '' : 'Full name must be at least 3 characters.'
}

export function validateUsername(value) {
  const requiredMessage = validateRequired(value, 'Username')
  if (requiredMessage) {
    return requiredMessage
  }

  const username = String(value).trim()

  if (username.length < 3) {
    return 'Username must be at least 3 characters.'
  }

  return /^[a-zA-Z0-9._-]+$/.test(username)
    ? ''
    : 'Username can only use letters, numbers, periods, underscores, and hyphens.'
}

export function validateBirthday(value) {
  const requiredMessage = validateRequired(value, 'Birthday')
  if (requiredMessage) {
    return requiredMessage
  }

  const birthday = new Date(value)

  if (Number.isNaN(birthday.getTime())) {
    return 'Enter a valid birthday.'
  }

  return birthday <= new Date() ? '' : 'Birthday cannot be in the future.'
}
