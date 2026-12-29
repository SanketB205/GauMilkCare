import { addDays, addMonths, daysBetween, duration, round } from './dates.js'
export const states = ['pending', 'pregnant', 'negative', 'completed', 'ended']
export const active = (r) => r && ['pending', 'pregnant'].includes(r.status)
export const cowLabel = (c) => (c.name ? c.name + ' · ' + c.tag : c.tag)
export const history = (cycles, id) =>
  cycles.filter((r) => r.cowId === id).sort((a, b) => a.ai.localeCompare(b.ai))
export const current = (cycles, id) => history(cycles, id).at(-1)
export function counts(cycles, now) {
  const pregnant = cycles.filter((r) => r.status === 'pregnant')
  return {
    pregnant: pregnant.length,
    pending: cycles.filter((r) => r.status === 'pending').length,
    upcoming: pregnant.filter((r) => r.due >= now && r.due <= addDays(now, 30)).length,
  }
}
export const amount = (r) => (r.price == null ? null : round(r.quantity * r.price))
export function totals(list) {
  const result = { morning: 0, evening: 0, quantity: 0, income: null, missing: 0 }
  for (const r of list) {
    result[r.session] = round(result[r.session] + r.quantity)
    result.quantity = round(result.quantity + r.quantity)
    if (r.price == null) result.missing++
    else result.income = round((result.income || 0) + amount(r))
  }
  return result
}
export function groupByDate(records, key) {
  const groups = new Map()
  for (const record of records) {
    const date = key(record)
    if (!groups.has(date)) groups.set(date, [])
    groups.get(date).push(record)
  }
  return groups
}
export function daily(milk, from, to) {
  const grouped = groupByDate(milk, (r) => r.date)
  const rows = []
  for (let k = from; k <= to; k = addDays(k, 1))
    rows.push({ date: k, ...totals(grouped.get(k) || []) })
  return rows
}
export function progress(r, now) {
  const end = r.end || now
  const elapsed = Math.max(0, daysBetween(r.conception, end))
  const percent = Math.min(
    100,
    Math.round((100 * elapsed) / Math.max(1, daysBetween(r.conception, r.due))),
  )
  return { ...duration(r.conception, end), percent: r.status === 'completed' ? 100 : percent }
}
export function reminders(cycles, now) {
  return cycles
    .filter(active)
    .flatMap((r) => {
      if (r.status === 'pending') return [{ cycle: r, key: 'check', date: r.check }]
      const date = addMonths(r.conception, duration(r.conception, now).months + 1)
      return [
        ...(date < r.due ? [{ cycle: r, date, key: 'milestone' }] : []),
        { cycle: r, key: 'delivery', date: r.due },
      ]
    })
    .sort((a, b) => a.date.localeCompare(b.date))
}
