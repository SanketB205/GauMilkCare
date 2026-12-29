import { upsert } from './store.js'
export const cowService = {
  save(data, record) {
    const tag = record.tag.trim()
    if (!tag) throw Error('required')
    if (data.cows.some((c) => c.id !== record.id && c.tag.toUpperCase() === tag.toUpperCase()))
      throw Error('duplicateTag')
    return {
      ...data,
      cows: upsert(data.cows, {
        ...record,
        tag,
        name: record.name?.trim(),
        breed: record.breed?.trim(),
      }),
    }
  },
  remove(data, id) {
    const removed = data.cycles.filter((r) => r.cowId === id).map((r) => r.id)
    return {
      ...data,
      cows: data.cows.filter((c) => c.id !== id),
      cycles: data.cycles.filter((r) => r.cowId !== id),
      alerts: data.alerts.filter((n) => !removed.includes(n.cycleId)),
    }
  },
}
