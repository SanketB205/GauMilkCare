import { upsert } from './store.js'
import { active, current } from '../utils/farm.js'
import { addDays, today } from '../utils/dates.js'
export const aiService = {
  add(data, { cowId, ai, check }) {
    const last = current(data.cycles, cowId)
    if (!data.cows.some((c) => c.id === cowId)) throw Error('chooseCow')
    if (active(last)) throw Error('openRecord')
    if (last && ai <= (last.end || last.ai)) throw Error('laterDate')
    if (!ai || ai > today() || !check || check < ai) throw Error('invalidDates')
    const row = {
      cowId,
      ai,
      check,
      status: 'pending',
      conception: ai,
      due: addDays(ai, 280),
      confirmation: null,
      end: null,
      updatedAt: new Date().toISOString(),
    }
    return { ...data, cycles: upsert(data.cycles, row) }
  },
}
