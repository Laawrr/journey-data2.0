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

