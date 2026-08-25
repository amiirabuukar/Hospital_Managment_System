// Centralized, reusable client-side validation helpers.
// These run BEFORE any request is sent to the backend so the API is never
// hit with obviously invalid data (e.g. a name of "-1", a negative age,
// an empty required field, etc). They intentionally mirror common backend
// constraints but do not replace server-side validation.

const NAME_RE = /^[A-Za-z][A-Za-z\s.'-]{1,59}$/
const PHONE_RE = /^\+?[0-9][0-9\s-]{6,14}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === ''
}

export function validateName(value, { label = 'Name', required = true } = {}) {
  const v = (value ?? '').trim()
  if (!v) return required ? `${label} is required.` : null
  if (v.length < 2) return `${label} must be at least 2 characters.`
  if (!NAME_RE.test(v)) {
    return `${label} can only contain letters, spaces, apostrophes and hyphens (no numbers).`
  }
  return null
}

export function validateEmail(value, { required = true } = {}) {
  const v = (value ?? '').trim()
  if (!v) return required ? 'Email is required.' : null
  if (!EMAIL_RE.test(v)) return 'Enter a valid email address.'
  return null
}

export function validatePassword(value, { minLength = 6 } = {}) {
  const v = value ?? ''
  if (!v) return 'Password is required.'
  if (v.length < minLength) return `Password must be at least ${minLength} characters.`
  if (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v)) {
    return 'Password must contain at least one letter and one number.'
  }
  return null
}

export function validatePhone(value, { required = false } = {}) {
  const v = (value ?? '').trim()
  if (!v) return required ? 'Phone number is required.' : null
  if (!PHONE_RE.test(v)) return 'Enter a valid phone number (digits only, 7–15 characters).'
  return null
}

export function validateAge(value, { required = true, min = 0, max = 120 } = {}) {
  const v = (value ?? '').toString().trim()
  if (!v) return required ? 'Age is required.' : null
  const n = Number(v)
  if (!Number.isFinite(n) || !Number.isInteger(n)) return 'Age must be a whole number.'
  if (n < min) return `Age cannot be negative.`
  if (n > max) return `Age must be ${max} or less.`
  return null
}

export function validateRequired(value, label = 'This field') {
  return isBlank(value) ? `${label} is required.` : null
}

export function validatePositiveNumber(value, { label = 'Amount', required = true } = {}) {
  const v = (value ?? '').toString().trim()
  if (!v) return required ? `${label} is required.` : null
  const n = Number(v)
  if (!Number.isFinite(n)) return `${label} must be a number.`
  if (n <= 0) return `${label} must be greater than 0.`
  return null
}

export function validateMinLength(value, min, label = 'This field') {
  const v = (value ?? '').trim()
  if (v.length < min) return `${label} must be at least ${min} characters.`
  return null
}

export function validateNotPast(value, { required = true, label = 'Date' } = {}) {
  const v = (value ?? '').trim()
  if (!v) return required ? `${label} is required.` : null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const chosen = new Date(v + 'T00:00:00')
  if (chosen < today) return `${label} cannot be in the past.`
  return null
}

// Runs a map of { field: validatorFn } against a form object.
// Returns an { field: errorMessage } object containing only failing fields.
export function runValidators(validatorMap) {
  const errors = {}
  for (const [field, fn] of Object.entries(validatorMap)) {
    const message = fn()
    if (message) errors[field] = message
  }
  return errors
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0
}
