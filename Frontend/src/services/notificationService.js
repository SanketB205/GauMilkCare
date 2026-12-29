import { addDays, addMonths } from '../utils/dates.js'
export const types = ['check', 'confirmed', 'milestone', 'delivery']
export const notificationService = {
  generate(data, now) {
    const events = new Map(data.alerts.map((n) => [n.id, n]))
    function add(r, key, date, month) {
      const id = [r.id, key, date].join(':')
      if (!data.preferences[key] || events.has(id) || date > now) return
      const read = false
      events.set(id, {
        id,
        cycleId: r.id,
        date,
        key,
        month,
        read,
        due: r.due,
        time: key === 'confirmed' ? '09:20' : '07:00',
      })
    }
    for (const r of data.cycles) {
      if (r.status === 'pending') add(r, 'check', r.check)
      if (r.status === 'pregnant') {
        add(r, 'confirmed', r.confirmation)
        for (let month = 1; month <= 9; month++) {
          const date = addMonths(r.conception, month)
          if (date >= r.confirmation && date < r.due) add(r, 'milestone', date, month)
        }
        add(r, 'delivery', addDays(r.due, -7))
      }
    }
    return [...events.values()].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
  },
  read: (data, id) => ({
    ...data,
    alerts: data.alerts.map((n) => (!id || n.id === id ? { ...n, read: true } : n)),
  }),
}
