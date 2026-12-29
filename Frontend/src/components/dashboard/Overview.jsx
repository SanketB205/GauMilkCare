import { Sun, Moon, Milk, IndianRupee, HeartPulse } from 'lucide-react'
import { CowIcon, StatCard } from '../common/UI'
import { Trend } from './CollectionChart'
import { useLocale } from '../../hooks/useLocale'
import { useFarm } from '../../context/FarmContext'
import { totals, daily, counts } from '../../utils/farm'
import { dayKey, money, number, addDays } from '../../utils/dates'
export function IncomeNote({ summary }) {
  const { t } = useLocale()
  return (
    summary.missing > 0 && (
      <p className="text-xs text-amber-800">{t(summary.income == null ? 'unpriced' : 'partial')}</p>
    )
  )
}
export function Stats({ dashboard = false }) {
  const { t } = useLocale(),
    { milk, cycles, cows, now } = useFarm()
  const week = daily(milk, addDays(now, -6), now),
    sum = week.at(-1)
  const month = Array.from({ length: 10 }, (_, i) => addDays(now, -27 + 3 * i))
  const herd = month.map((d) => cows.filter((c) => dayKey(new Date(c.createdAt)) <= d).length)
  const pregnant = month.map(
    (d) =>
      cycles.filter((r) => r.confirmation && r.confirmation <= d && (!r.end || r.end > d)).length,
  )
  const collection = (
    <StatCard
      icon={Milk}
      tone="blue"
      label={t('todayMilk')}
      value={sum.quantity}
      unit={t('litre')}
      extra={dashboard && <Trend tone="blue" values={week.map((r) => r.quantity)} />}
    />
  )
  return (
    <div className="stats">
      {dashboard ? (
        <>
          <StatCard
            icon={CowIcon}
            label={t('totalCows')}
            value={cows.length}
            extra={<Trend tone="green" values={herd} />}
          />
          <StatCard
            icon={HeartPulse}
            tone="rose"
            label={t('pregnantCows')}
            value={counts(cycles, now).pregnant}
            extra={<Trend tone="rose" values={pregnant} />}
          />
          {collection}
        </>
      ) : (
        <>
          {collection}
          <StatCard
            icon={Sun}
            tone="amber"
            label={t('morning')}
            value={sum.morning}
            unit={t('litre')}
          />
          <StatCard
            icon={Moon}
            tone="violet"
            label={t('evening')}
            value={sum.evening}
            unit={t('litre')}
          />
        </>
      )}
      <StatCard
        icon={IndianRupee}
        label={t('todayIncome')}
        value={money(sum.income)}
        tone="amber"
        extra={
          dashboard &&
          sum.income != null && <Trend tone="amber" values={week.map((r) => r.income || 0)} />
        }
      >
        <IncomeNote summary={sum} />
      </StatCard>
    </div>
  )
}
export function MilkOverview({ date }) {
  const { milk, now } = useFarm(),
    { t, format } = useLocale()
  const entries = milk.filter((r) => r.date === (date || now)),
    sum = totals(entries)
  return (
    <section className="card panel">
      <h2>{!date || date === now ? t('overviewMilk') : format(date)}</h2>
      <div className="grid grid-cols-2 gap-4 mt-5">
        {[
          ['morning', Sun, 'amber'],
          ['evening', Moon, 'violet'],
          ['quantity', Milk, 'blue'],
          ['income', IndianRupee, 'green'],
        ].map(([key, Icon, tone]) => (
          <div key={key} className="flex flex-wrap gap-3 items-center">
            <span className={'tile ' + tone}>
              <Icon size={21} />
            </span>
            <div>
              <div className="text-muted text-sm">{t(key)}</div>
              <strong className="text-lg">
                {key === 'income'
                  ? money(sum.income)
                  : !sum[key] && key !== 'quantity'
                    ? '—'
                    : number(sum[key]) + ' ' + t('litre')}
              </strong>
            </div>
          </div>
        ))}
      </div>
      <IncomeNote summary={sum} />
    </section>
  )
}
