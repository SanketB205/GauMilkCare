import { useState, useId } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useLocale } from '../../hooks/useLocale'
import { useFarm } from '../../context/FarmContext'
import { rangeStart, shortDate, number } from '../../utils/dates'
import { daily } from '../../utils/farm'
export const tooltipStyle = {
  backgroundColor: 'var(--color-surface)',
  border: '1px solid var(--color-control-line)',
  borderRadius: 12,
  color: 'var(--color-ink)',
}

const series = [
  ['morning', 'var(--color-series)'],
  ['evening', 'var(--color-series-alt)'],
]
export function Trend({ values, tone }) {
  const id = useId()
  const max = Math.max(...values),
    min = Math.min(...values)
  if (!max || max === min) return null
  const coords = values.map((v, i) => [
    (i * 94) / (values.length - 1),
    33 - (27 * (v - min)) / (max - min),
  ])
  const d = coords.reduce((path, [x, y], i) => {
    if (!i) return 'M0 ' + y
    const [px, py] = coords[i - 1],
      dx = (x - px) * 0.38
    return path + ' C' + (px + dx) + ' ' + py + ' ' + (x - dx) + ' ' + y + ' ' + x + ' ' + y
  }, '')
  return (
    <svg className={'trend ' + tone} viewBox="-2 0 99 42" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".22" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d + ' V42 H0Z'} fill={'url(#' + id + ')'} />
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}
export function Chart({ rows, lines = series }) {
  const { t } = useLocale(),
    id = useId()
  return (
    <>
      <div className="legend">
        {lines.map(([key, color]) => (
          <span key={key}>
            <i style={{ background: color }} />
            {t(key)}
          </span>
        ))}
      </div>
      <div className="plot">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart data={rows} margin={{ left: 0, right: 14, top: 8, bottom: 0 }}>
            <defs>
              {lines.map(([key, color]) => (
                <linearGradient key={key} id={id + key} x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor={color} stopOpacity=".14" />
                  <stop offset="1" stopColor={color} stopOpacity=".01" />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--color-line)" />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              minTickGap={14}
              tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
            />
            <YAxis
              width="auto"
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
              tickFormatter={(n) => number(n) + (lines === series ? ' ' + t('litre') : '')}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(n) => number(n) + (lines === series ? ' ' + t('litre') : '')}
            />
            {lines.map(([key, color]) => (
              <Area
                key={key}
                type="monotone"
                name={t(key)}
                dataKey={key}
                stroke={color}
                fill={'url(#' + id + key + ')'}
                strokeWidth={2.7}
                dot={
                  rows.length <= 10
                    ? { r: 4, fill: color, stroke: 'var(--color-surface)', strokeWidth: 1.5 }
                    : false
                }
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </>
  )
}
export default function CollectionChart() {
  const { now, milk } = useFarm(),
    { t, format } = useLocale()
  const [period, set] = useState('7')
  const rows = daily(milk, rangeStart(period, now), now).map((r) => ({
    ...r,
    label: format(r.date, shortDate),
  }))
  return (
    <section className="card panel chart">
      <div className="page-heading">
        <h2>{t('collection')}</h2>
        <select value={period} onChange={(e) => set(e.target.value)} aria-label={t('period')}>
          {['7', '30', 'month'].map((k) => (
            <option key={k} value={k}>
              {t('range' + k)}
            </option>
          ))}
        </select>
      </div>
      <Chart rows={rows} />
    </section>
  )
}
