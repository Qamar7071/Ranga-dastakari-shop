const nf = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 })

export function formatPrice(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '—'
  return `Rs ${nf.format(Math.round(n))}`
}

export function toDate(value) {
  if (!value) return null
  if (value instanceof Date) return value
  if (typeof value.toDate === 'function') return value.toDate()
  if (typeof value.seconds === 'number') return new Date(value.seconds * 1000)
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(value, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  const d = toDate(value)
  return d ? d.toLocaleDateString('en-GB', opts) : '—'
}

export function formatDateTime(value) {
  const d = toDate(value)
  return d ? d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'
}

export function formatRange(from, to) {
  const a = toDate(from)
  const b = toDate(to)
  if (!a || !b) return '—'
  const sameMonth = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
  const left = a.toLocaleDateString('en-GB', sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'short' })
  const right = b.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return `${left} – ${right}`
}

export const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`

export function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?'
}
