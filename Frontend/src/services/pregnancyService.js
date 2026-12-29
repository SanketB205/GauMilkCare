import { upsert } from './store.js'
import { addDays, today } from '../utils/dates.js'
export const transitions = {
  pending: ['pregnant', 'negative'],
  pregnant: ['completed', 'ended', 'negative'],
}
export const pregnancyService = {
  save(data, id, values) {
    const record = data.cycles.find((r) => r.id === id)
    if (!record) throw Error('error')
    const { ai } = record,
      next = { ...record, ...values, updatedAt: new Date().toISOString() }
    if (
      values.status &&
      values.status !== record.status &&
      !transitions[record.status]?.includes(values.status)
    )
      throw Error('invalidStatus')
    if (
      !next.conception ||
      next.conception > today() ||
      !next.due ||
      next.due <= next.conception ||
      !next.check ||
      next.check < ai
    )
      throw Error('invalidDates')
    if (next.status === 'pregnant') {
      if (
        !next.confirmation ||
        next.confirmation < ai ||
        next.confirmation < next.conception ||
        next.confirmation > today()
      )
        throw Error('invalidDates')
    }
    if (next.status === 'negative') next.confirmation = null
    if (['completed', 'ended'].includes(next.status)) {
      if (!next.end || next.end < record.confirmation || next.end > today())
        throw Error('invalidDates')
    }
    return { ...data, cycles: upsert(data.cycles, next) }
  },
  estimate: (conception) => addDays(conception, 280),
}
