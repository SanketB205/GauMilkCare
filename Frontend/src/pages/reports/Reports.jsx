import { useState } from 'react'
import {
  FileSpreadsheet,
  FileText,
  Milk,
  IndianRupee,
  CalendarDays,
  HeartPulse,
  Clock3,
} from 'lucide-react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import toast from 'react-hot-toast'
import { useFarm } from '../../context/FarmContext'
import { useLocale } from '../../hooks/useLocale'
import {
  Button,
  PageHeader,
  FilterBar,
  DatePicker,
  Select,
  StatCard,
  Pagination,
  DataTable,
} from '../../components/common/UI'
import { Chart, tooltipStyle } from '../../components/dashboard/CollectionChart'
import { IncomeNote } from '../../components/dashboard/Overview'
import { reportTypes, reportService } from '../../services/reportService'
import { excelReport, pdfReport } from '../../services/exportReport'
import { addDays, money, number, shortDate } from '../../utils/dates'
import { quality } from '../../services/milkService'
export default function Reports() {
  const { milk, cows, cycles, now, profile } = useFarm(),
    { t, format } = useLocale()
  const [type, setType] = useState('daily'),
    [from, start] = useState(addDays(now, -29)),
    [to, end] = useState(now),
    [busy, setBusy] = useState(false)
  const valid = from && to && from <= to && to <= now
  const { headers, rows, chart, summary } = reportService.calculate({
    type,
    from,
    to,
    milk,
    cows,
    cycles,
  })
  const preg = type === 'pregReport',
    litre = t('litre')
  const heading = (key) => {
    const units = {
      morning: litre,
      evening: litre,
      quantity: litre,
      priced: litre,
      income: '₹',
      ...quality,
    }
    return (
      (key === 'date' && ['weekly', 'monthly'].includes(type)
        ? t(type === 'weekly' ? 'weekOf' : 'monthLabel')
        : t(key)) + (units[key] ? ' (' + units[key] + ')' : '')
    )
  }
  const titles = headers.map(heading)
  const dateLabel = (date, short) =>
    format(
      date,
      type === 'monthly' ? { month: 'short', year: 'numeric' } : short ? shortDate : undefined,
    )
  const cell = (v, key) => {
    if (v == null) return null
    if (['status', 'session'].includes(key)) return t(v)
    if (['date', 'aiDate', 'confirmDate', 'due', 'endDate'].includes(key))
      return key === 'date' ? dateLabel(v) : format(v)
    return v
  }
  const data = rows.map((row) => row.map((v, i) => cell(v, headers[i])))
  const plot = chart.map((r) => ({
    ...r,
    label: preg ? t(r.status) : dateLabel(r.date, true) + (r.session ? ' · ' + t(r.session) : ''),
  }))
  async function download(exporter) {
    setBusy(true)
    try {
      await exporter({
        title: 'GauMilkCare · ' + t(type),
        subtitle: profile.farm + ' · ' + format(from) + ' – ' + format(to),
        headers: titles,
        rows: data,
        name: 'GauMilkCare-' + type + '-' + from + '-' + to,
      })
      toast.success(t('exported'))
    } catch {
      toast.error(t('exportError'))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="stack">
      <PageHeader title={t('reports')}>
        <div className="flex gap-2 flex-wrap">
          {[
            [excelReport, FileSpreadsheet, 'excel'],
            [pdfReport, FileText, 'pdf'],
          ].map(([fn, Icon, key]) => (
            <Button
              variant="outline"
              key={key}
              disabled={busy || !rows.length || !valid}
              icon={Icon}
              onClick={() => download(fn)}
            >
              {t(key)}
            </Button>
          ))}
        </div>
      </PageHeader>
      <div className="card panel">
        <FilterBar>
          <Select
            label={t('reportType')}
            value={type}
            onChange={(e) => setType(e.target.value)}
            options={reportTypes.map((key) => [key, t(key)])}
          />
          <DatePicker
            label={t('from')}
            max={now}
            value={from}
            onChange={(e) => start(e.target.value)}
          />
          <DatePicker label={t('to')} max={now} value={to} onChange={(e) => end(e.target.value)} />
        </FilterBar>
        {preg && <p className="mt-2 text-sm text-muted">{t('byAI')}</p>}
        {!valid && (
          <p role="alert" className="text-error mt-2">
            {t('invalidDates')}
          </p>
        )}
      </div>
      {valid && (
        <>
          <div className="stats three">
            {preg ? (
              <>
                <StatCard label={t('aiHistory')} value={rows.length} icon={CalendarDays} />
                <StatCard
                  label={t('pregnantCows')}
                  value={summary.pregnant}
                  icon={HeartPulse}
                  tone="rose"
                />
                <StatCard
                  label={t('pendingCount')}
                  value={summary.pending}
                  icon={Clock3}
                  tone="amber"
                />
              </>
            ) : (
              <>
                <StatCard
                  label={t('quantity')}
                  value={summary.quantity}
                  unit={litre}
                  icon={Milk}
                  tone="blue"
                />
                <StatCard label={t('income')} value={money(summary.income)} icon={IndianRupee}>
                  <IncomeNote summary={summary} />
                </StatCard>
                <StatCard
                  label={t('entries')}
                  value={rows.length}
                  icon={CalendarDays}
                  tone="amber"
                />
              </>
            )}
          </div>
          {rows.length > 0 && (
            <div className="card panel">
              <h2>{t(type)}</h2>
              {preg ? (
                <div className="h-72 mt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={plot} layout="vertical">
                      <XAxis stroke="var(--color-muted)" type="number" allowDecimals={false} />
                      <YAxis
                        stroke="var(--color-muted)"
                        width={110}
                        type="category"
                        dataKey="label"
                        tick={{ fontSize: 12 }}
                        interval={0}
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        cursor={{ fill: 'var(--color-hover)' }}
                      />
                      <Bar
                        isAnimationActive={false}
                        dataKey="count"
                        name={t('entries')}
                        fill="var(--color-series)"
                        radius={5}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <Chart
                  rows={plot}
                  lines={
                    type === 'quality'
                      ? [
                          ['fat', 'var(--color-series)'],
                          ['snf', 'var(--color-series-alt)'],
                        ]
                      : type === 'milkIncome'
                        ? [['income', 'var(--color-series)']]
                        : undefined
                  }
                />
              )}
            </div>
          )}
          <section className="card panel">
            <Pagination key={type + from + to} items={data} size={12} empty="noReport">
              {(items) => (
                <DataTable
                  headers={titles}
                  rows={items.map((row, i) => ({
                    id: i,
                    cells: row.map((v) => (typeof v === 'number' ? number(v) : (v ?? '—'))),
                  }))}
                />
              )}
            </Pagination>
          </section>
        </>
      )}
    </div>
  )
}
