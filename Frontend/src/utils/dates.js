export const dayKey = (date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
export const today = () => dayKey(new Date())
export const localDate = (key) => new Date(key + 'T12:00:00')
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000)
export function addDays(key, days) {
  const d = localDate(key)
  d.setDate(d.getDate() + days)
  return dayKey(d)
}
export function addMonths(key, months) {
  const d = localDate(key),
    original = d.getDate()
  d.setDate(1)
  d.setMonth(d.getMonth() + months)
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  d.setDate(Math.min(original, last))
  return dayKey(d)
}
export function duration(start, end) {
  if (end < start) return { months: 0, days: 0 }
  const a = localDate(start),
    b = localDate(end)
  let months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth()
  if (addMonths(start, months) > end) months--
  return { months, days: daysBetween(addMonths(start, months), end) }
}
export function rangeStart(period, now) {
  return period === 'month' ? now.slice(0, 8) + '01' : addDays(now, 1 - Number(period))
}
export const shortDate = { day: 'numeric', month: 'short' }
export const longDate = { ...shortDate, year: 'numeric' }
export const dateText = (key, lang = 'en', options = longDate) =>
  key
    ? localDate(key).toLocaleDateString(lang + '-IN', { ...options, numberingSystem: 'latn' })
    : '—'
export const number = (n) =>
  n == null ? '—' : n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
export const money = (n) => (n == null ? '—' : '₹' + number(n))
export const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100
