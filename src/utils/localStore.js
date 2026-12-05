export function readJSON(key, fallback, store = globalThis.localStorage) {
  try {
    const raw = store?.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON(key, value, store = globalThis.localStorage) {
  try {
    if (value === undefined || value === null) store?.removeItem(key)
    else store?.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
