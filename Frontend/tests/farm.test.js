import test from 'node:test'
import assert from 'node:assert/strict'
import { seedFarm } from '../src/mocks/seed.js'
import { milkService } from '../src/services/milkService.js'
import { cowService } from '../src/services/cowService.js'
import { aiService } from '../src/services/aiService.js'
import { pregnancyService } from '../src/services/pregnancyService.js'
import { notificationService } from '../src/services/notificationService.js'
import { reportService, reportTypes } from '../src/services/reportService.js'
import { duration, addMonths, addDays } from '../src/utils/dates.js'
import { progress, history, totals, counts, reminders } from '../src/utils/farm.js'
import { readFileSync } from 'node:fs'
const day = '2025-03-31'
test('seeded totals and alerts are reproducible', () => {
  const farm = seedFarm(undefined, day)
  assert.deepEqual(totals(farm.milk.filter((r) => r.date === day)), {
    quantity: 128,
    morning: 68,
    evening: 60,
    income: 5120,
    missing: 0,
  })
  assert.equal(counts(farm.cycles, day).pregnant, 8)
  assert.equal(reminders(farm.cycles, day)[0].date, day)
  const alerts = notificationService.generate(farm, day)
  assert.deepEqual(notificationService.generate({ ...farm, alerts }, day), alerts)
  const read = notificationService.read({ ...farm, alerts })
  assert.equal(
    notificationService.generate(read, day).some((n) => !n.read),
    false,
  )
})
test('farm level milk only, price optional, duplicate guard, edit and deletion', () => {
  const empty = seedFarm({ name: 'A' })
  const record = { quantity: 1.25, price: '', date: day, session: 'morning', cowId: 'no' }
  const added = milkService.save(empty, record)
  assert.equal(totals(added.milk).income, null)
  assert.ok(!('cowId' in added.milk[0]))
  assert.throws(() => milkService.save(added, record), /duplicateMilk/)
  const priced = milkService.save(added, { ...added.milk[0], price: 40.4 })
  assert.equal(totals(priced.milk).income, 50.5)
  const full = milkService.save(priced, { ...record, session: 'evening' })
  assert.equal(totals(full.milk).missing, 1)
  assert.throws(() => milkService.save(full, { ...full.milk[0], session: 'morning' }))
  assert.equal(milkService.remove(priced, priced.milk[0].id).milk.length, 0)
})
test('cow uniqueness, adjusted conception, history and closed records', () => {
  let data = cowService.save(seedFarm({ name: 'A' }), { tag: 'ABC' })
  assert.throws(() => cowService.save(data, { tag: ' abc ' }), /duplicateTag/)
  const cowId = data.cows[0].id
  const values = { cowId, ai: day, check: addDays(day, 30) }
  data = aiService.add(data, values)
  const { id, due } = data.cycles[0]
  assert.equal(due, addDays(day, 280))
  assert.throws(() => aiService.add(data, values), /openRecord/)
  const conception = addDays(day, 1)
  data = pregnancyService.save(data, id, {
    status: 'pregnant',
    confirmation: values.check,
    conception,
    due: addDays(conception, 280),
  })
  assert.equal(progress(data.cycles[0], addDays(conception, 140)).percent, 50)
  data = pregnancyService.save(data, id, { status: 'ended', end: '2025-06-01' })
  data = aiService.add(data, { cowId, ai: '2025-07-02', check: '2025-08-01' })
  assert.deepEqual(
    history(data.cycles, cowId).map((r) => r.status),
    ['ended', 'pending'],
  )
  assert.equal(cowService.remove(data, cowId).cycles.length, 0)
})
test('calendar months and leap days', () => {
  assert.equal(addMonths('2024-01-31', 1), '2024-02-29')
  assert.deepEqual(duration('2024-01-31', '2024-03-01'), { months: 1, days: 1 })
})
test('all report periods use the same selected records', () => {
  const farm = seedFarm(undefined, day)
  for (const type of reportTypes) {
    const report = reportService.calculate({ ...farm, from: addDays(day, -29), to: day, type })
    assert.ok(report.rows.length)
    if (type === 'pregReport') continue
    assert.deepEqual(report.summary, totals(farm.milk.slice(0, 60)))
    if (type !== 'quality')
      assert.equal(
        report.rows.reduce((total, row) => total + row.at(-1), 0),
        report.summary.income,
      )
  }
})
test('language files have matching keys and substitutions', () => {
  const get = (lang) => JSON.parse(readFileSync('src/locales/' + lang + '.json'))
  const en = get('en')
  const vars = (v) => (v.match(/{{\w+}}/g) || []).sort()
  for (const lang of ['hi', 'mr']) {
    const dict = get(lang)
    assert.deepEqual(Object.keys(dict), Object.keys(en))
    for (const k in dict) {
      assert.ok(dict[k])
      assert.deepEqual(vars(dict[k]), vars(en[k]))
    }
  }
})
