import { upsert } from './store.js'
export const quality = { fat: '%', snf: '%', clr: '', water: '%', temperature: '°C' }
export const milkService = {
  save(data, record) {
    if (
      data.milk.some(
        (m) => m.id !== record.id && m.date === record.date && m.session === record.session,
      )
    )
      throw Error('duplicateMilk')
    const { id, date, session, quantity } = record
    const entry = {
      id,
      date,
      session,
      quantity: Number(quantity),
      updatedAt: new Date().toISOString(),
    }
    for (const key of ['price', ...Object.keys(quality)])
      entry[key] = record[key] == null || record[key] === '' ? null : Number(record[key])
    return { ...data, milk: upsert(data.milk, entry) }
  },
  remove: (data, id) => ({ ...data, milk: data.milk.filter((r) => r.id !== id) }),
}
