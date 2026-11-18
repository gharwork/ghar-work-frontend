export const fullName = (person) =>
  [person?.first_name, person?.last_name].filter(Boolean).join(' ').trim()

export function formatDate(value, lang = 'en', withTime = false) {
  const date = value ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(lang === 'ur' ? 'ur-PK' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  }).format(date)
}

export function formatMoney(value) {
  const amount = Number(value)
  if (value == null || value === '' || !Number.isFinite(amount)) return '—'
  return `Rs ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(amount)}`
}

export const initials = (label) =>
  String(label || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
