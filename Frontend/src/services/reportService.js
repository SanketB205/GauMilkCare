import { addDays, localDate, round } from '../utils/dates.js'
import { totals, states, groupByDate } from '../utils/farm.js'
import { quality } from './milkService.js'
export const reportTypes = ['daily', 'weekly', 'monthly', 'milkIncome', 'quality', 'pregReport']
function period(date, type) {
  if (type === 'monthly') return date.slice(0, 7) + '-01'
  if (type === 'weekly') return addDays(date, -((localDate(date).getDay() + 6) % 7))
  return date
}
export const reportService = {
  calculate({ type, from, to, milk, cycles, cows }) {
    const matches = (date) => date >= from && date <= to
    if (type === 'pregReport') {
      const selected = cycles.filter((r) => matches(r.ai)).sort((a, b) => a.ai.localeCompare(b.ai))
      const rows = selected.map((r) => [
        cows.find((c) => c.id === r.cowId)?.tag,
        r.ai,
        r.status,
        r.confirmation,
        r.status === 'pregnant' ? r.due : null,
        r.end,
      ])
      const chart = states.map((status) => ({
        status,
        count: selected.filter((r) => r.status === status).length,
      }))
      return {
        headers: ['tag', 'aiDate', 'status', 'confirmDate', 'due', 'endDate'],
        rows,
        chart,
        summary: Object.fromEntries(chart.map((r) => [r.status, r.count])),
      }
    }
    const selected = milk
      .filter((m) => matches(m.date))
      .sort((a, b) => a.date.localeCompare(b.date) || b.session.localeCompare(a.session))
    const summary = totals(selected)
    if (type === 'quality') {
      const keys = Object.keys(quality)
      const rows = selected
        .filter((m) => keys.some((k) => m[k] != null))
        .map((r) => [r.date, r.session, ...keys.map((k) => r[k])])
      return {
        headers: ['date', 'session', ...keys],
        rows,
        summary,
        chart: rows.map(([date, session, fat, snf]) => ({ date, session, fat, snf })),
      }
    }
    const grouped = groupByDate(selected, (r) => period(r.date, type))
    const chart = Array.from(grouped, ([date, group]) => ({ date, ...totals(group) }))
    const headers =
      type === 'milkIncome'
        ? ['date', 'quantity', 'priced', 'income']
        : ['date', 'morning', 'evening', 'quantity', 'income']
    const rows = chart.map((r) => {
      const priced = grouped.get(r.date).filter((m) => m.price != null)
      return headers.map((k) => (k === 'priced' ? round(totals(priced).quantity) : r[k]))
    })
    return { headers, rows, chart, summary }
  },
}
