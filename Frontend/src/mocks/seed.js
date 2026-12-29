import { notificationService } from '../services/notificationService.js'
import { addDays, addMonths, today, daysBetween } from '../utils/dates.js'

const sample = {
  name: 'Rajesh Patil',
  farm: 'Patil Dairy Farm',
  phone: '9876543210',
  email: 'rajesh@example.com',
}
const options = { check: true, confirmed: true, milestone: true, delivery: true }
export function seedFarm(profile = sample, now = today()) {
  const data = { profile, preferences: options, cows: [], milk: [], cycles: [], alerts: [] }
  if (profile !== sample) return data
  const date = (n) => addDays(now, -n)
  const stamp = (key, h) => new Date(key + 'T' + h + ':00').toISOString()
  const names =
    'Gauri Lakshmi Radha Nandini Champa Rani Meera Shyama Moti Parvati Tara Kaveri Durga Ganga Lali Krishna Maya Tulsi Savitri Sona Bela Chanda Kajal Devi'.split(
      ' ',
    )
  data.cows = names.map((name, i) => ({
    id: 'c' + i,
    name,
    tag: 'GC-' + (101 + i),
    breed: ['Gir', 'Holstein Friesian', 'Jersey', 'Sahiwal'][i % 4],
    createdAt: stamp(date(i < 17 ? 450 - i * 6 : [29, 22, 21, 16, 9, 4, 0][i - 17]), '10:15'),
  }))
  for (let i = 0; i < 95; i++) {
    const q = [
      [68, 60],
      [62, 54],
      [74, 64],
      [65, 52],
      [71, 59],
      [59, 49],
      [64, 55],
    ][i] || [57 + ((i * 17) % 19), 46 + ((i * 11) % 19)]
    for (const [j, session] of ['morning', 'evening'].entries()) {
      data.milk.push({
        id: session + i,
        date: date(i),
        session,
        quantity: q[j],
        price: i === 8 ? null : 40 - (i % 3 === 0 ? 0 : i % 3),
        fat: 3.8 + j * 0.2,
        snf: 8.5,
        clr: 28 + (i % 3),
        water: 0,
        temperature: 28 + j,
        createdAt: stamp(date(i), j ? '18:10' : '06:30'),
      })
    }
  }
  // Dates relative to the first launch keep sample reminders useful.
  const cycles = [
    [0, 30, 'pending'],
    [1, 278, 'pregnant'],
    [2, 0, 'pregnant'],
    [3, 26, 'pending'],
    [4, 166, 'pregnant'],
    [5, 93, 'pregnant'],
    [6, 54, 'pregnant'],
    [7, 43, 'pregnant'],
    [8, 33, 'pregnant'],
    [9, 30, 'pregnant'],
    [10, 9, 'pending'],
    [11, 72, 'negative'],
    [12, 330, 'completed'],
    [13, 145, 'ended'],
    [0, 109, 'negative'],
    [7, 128, 'negative'],
  ]
  data.cycles = cycles.map(([i, age, status], index) => {
    const ai = i === 2 ? addMonths(date(-3), -5) : date(age)
    const closed = ['completed', 'ended'].includes(status)
    const confirmation = ['negative', 'pending'].includes(status) ? null : addDays(ai, 30)
    const end = closed ? addDays(ai, status === 'completed' ? 279 : 77) : null
    return {
      id: 'p' + index,
      cowId: 'c' + i,
      ai,
      check: addDays(ai, 30),
      status,
      conception: ai,
      due: addDays(ai, 280),
      confirmation,
      end,
      createdAt: stamp(ai, '07:45'),
      updatedAt: stamp(
        end || confirmation || (status === 'negative' ? addDays(ai, 30) : ai),
        '09:20',
      ),
    }
  })
  data.alerts = notificationService
    .generate(data, now)
    .map((n) => ({ ...n, read: daysBetween(n.date, now) > 1 }))
  return data
}
