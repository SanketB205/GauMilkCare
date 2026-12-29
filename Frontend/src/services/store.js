// Local identifiers must also work when testing over a farm's local network.
export const newId = () =>
  crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
export const store = {
  load(id) {
    const value = localStorage.getItem('gau.data.' + id)
    if (!value) throw Error('error')
    return JSON.parse(value)
  },
  save(id, data) {
    localStorage.setItem('gau.data.' + id, JSON.stringify(data))
  },
}
export function upsert(list, record) {
  if (!record.id) return [{ ...record, id: newId(), createdAt: new Date().toISOString() }, ...list]
  return list.map((r) => (r.id === record.id ? { ...r, ...record } : r))
}
