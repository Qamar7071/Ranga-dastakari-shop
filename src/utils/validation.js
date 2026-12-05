export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// 03XXXXXXXXX, +923XXXXXXXXX, 923XXXXXXXXX, or any 10–15 digit international number
export const PHONE_RE = /^(\+?92|0)?3\d{9}$|^\+?\d{10,15}$/

export const rules = {
  required: (msg = 'This field is required.') => (v) =>
    v === undefined || v === null || String(v).trim() === '' ? msg : null,
  email: (msg = 'Enter a valid email address.') => (v) => (v && !EMAIL_RE.test(String(v).trim()) ? msg : null),
  phone: (msg = 'Enter a valid phone number, e.g. 03001234567.') => (v) =>
    v && !PHONE_RE.test(String(v).replace(/[\s-]/g, '')) ? msg : null,
  min: (n, msg) => (v) => (v && String(v).trim().length < n ? msg || `Use at least ${n} characters.` : null),
  max: (n, msg) => (v) => (v && String(v).length > n ? msg || `Use ${n} characters or fewer.` : null),
  number: (msg = 'Enter a number.') => (v) => (v !== '' && v !== null && v !== undefined && !Number.isFinite(Number(v)) ? msg : null),
  range: (lo, hi, msg) => (v) =>
    v === '' || v === null || v === undefined
      ? null
      : Number(v) < lo || Number(v) > hi
        ? msg || `Enter a value between ${lo} and ${hi}.`
        : null,
  match: (getOther, msg = 'Values do not match.') => (v, values) => (v !== getOther(values) ? msg : null),
}

/** schema: { field: [validatorFn, ...] } → { field: 'first error' } */
export function validate(values, schema) {
  const errors = {}
  for (const [field, validators] of Object.entries(schema)) {
    for (const fn of validators) {
      const err = fn(values[field], values)
      if (err) {
        errors[field] = err
        break
      }
    }
  }
  return errors
}

export const hasErrors = (errors) => Object.values(errors).some(Boolean)

export function friendlyFirebaseError(err) {
  const code = err?.code || ''
  const map = {
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/wrong-password': 'Email or password is incorrect.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/email-already-in-use': 'An account with this email already exists. Try logging in.',
    'auth/weak-password': 'Password is too weak. Use at least 8 characters.',
    'auth/too-many-requests': 'Too many attempts. Please wait a minute and try again.',
    'auth/network-request-failed': 'Network error. Check your connection and try again.',
    'auth/requires-recent-login': 'Please log in again to make this change.',
    'permission-denied': 'You do not have permission to do that.',
    'storage/unauthorized': 'You do not have permission to upload this file.',
    'storage/quota-exceeded': 'Storage quota exceeded. Please contact the shop.',
    unavailable: 'The service is temporarily unavailable. Please try again.',
  }
  return map[code] || err?.message || 'Something went wrong. Please try again.'
}
