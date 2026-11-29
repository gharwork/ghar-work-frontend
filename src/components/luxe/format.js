export { formatDate, formatMoney, fullName, initials } from '@/components/admin/shared/format.js'

export function formatDistance(km, copy) {
  if (km == null) return ''
  if (km < 1) return copy('Under 1 km away', '1 کلومیٹر سے کم')
  return copy(`${km} km away`, `${km} کلومیٹر دور`)
}

export function formatYears(years, copy) {
  if (!years) return copy('New on GharWork', 'گھر ورک پر نئے')
  return copy(`${years} yr${years === 1 ? '' : 's'} experience`, `${years} سال کا تجربہ`)
}

export function timeAgo(value, copy) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 60000))
  if (!Number.isFinite(minutes)) return ''
  if (minutes < 60) return copy(`${minutes || 1} min ago`, `${minutes || 1} منٹ پہلے`)
  const hours = Math.round(minutes / 60)
  if (hours < 24) return copy(`${hours} hr ago`, `${hours} گھنٹے پہلے`)
  const days = Math.round(hours / 24)
  return copy(`${days} day${days === 1 ? '' : 's'} ago`, `${days} دن پہلے`)
}

export function daysLeft(value) {
  return Math.max(0, Math.ceil((new Date(value).getTime() - Date.now()) / 86400000))
}
