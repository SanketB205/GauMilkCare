import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Milk,
  CalendarDays,
  Tractor,
  Syringe,
  HeartPulse,
  Sun,
  Plus,
  ArrowRight,
  Moon,
  Sunset,
} from 'lucide-react'
import { useFarm } from '../../context/FarmContext'
import { useLocale } from '../../hooks/useLocale'
import { CowIcon, Button, EmptyState } from '../../components/common/UI'
import { Stats, MilkOverview } from '../../components/dashboard/Overview'
import CollectionChart from '../../components/dashboard/CollectionChart'
import { ReminderRow } from '../../components/notifications/NotificationItem'
import { reminders, cowLabel } from '../../utils/farm'
import { shortDate, dayKey, number } from '../../utils/dates'
import MilkForm from '../../components/milk/MilkForm'
import CowForm from '../../components/cows/CowForm'
import AIForm from '../../components/pregnancy/AIForm'
import './dashboard.css'
function Welcome() {
  const { profile, now } = useFarm(),
    { format, t } = useLocale()
  const hour = new Date().getHours()
  const [greeting, Icon] =
    hour < 12 ? ['am', Sun] : hour < 17 ? ['noon', Sun] : ['pm', hour < 19 ? Sunset : Moon]
  return (
    <div className="welcome">
      <div>
        <h1>
          {t(greeting, { name: profile.name.split(' ')[0] })}{' '}
          <Icon className="inline-block text-amber-500" size={28} fill="#ffd561" />
        </h1>
        <div className="farm-info">
          <span>
            <Tractor size={18} />
            {profile.farm}
          </span>
          <span>
            <CalendarDays size={17} />
            {format(now, { weekday: 'long', ...shortDate, year: 'numeric' })}
          </span>
        </div>
      </div>
    </div>
  )
}
function Actions() {
  const { t } = useLocale(),
    [dialog, set] = useState(null)
  const close = () => set(null)
  return (
    <section className="quick">
      <h2>{t('quick')}</h2>
      <div className="stats">
        {[
          [Milk, 'addMilk'],
          [CowIcon, 'addCow'],
          [Syringe, 'addAI'],
          [HeartPulse, 'viewPreg'],
        ].map(([Icon, key], i) => (
          <Button
            key={key}
            variant={i ? 'outline' : 'primary'}
            {...(i === 3 ? { to: '/pregnancy' } : { onClick: () => set(i) })}
          >
            <span className="relative">
              <Icon size={21} />
              {i < 2 && <Plus className="action-plus" size={12} strokeWidth={3} />}
            </span>
            {t(key)}
          </Button>
        ))}
      </div>
      {dialog === 0 && <MilkForm close={close} />}
      {dialog === 1 && <CowForm close={close} />}
      {dialog === 2 && <AIForm close={close} />}
    </section>
  )
}
function Recent() {
  const { cycles, cows, milk, cowById, now } = useFarm(),
    { t, format, lang } = useLocale()
  const rows = [
    ...cows.map((c) => [
      c.createdAt,
      CowIcon,
      'green',
      t('cowAdded') + ' · ' + cowLabel(c),
      '/cows/' + c.id,
    ]),
    ...cycles.map((r) => [
      r.updatedAt,
      HeartPulse,
      'rose',
      t(r.status) + ' · ' + cowLabel(cowById(r.cowId)),
      '/pregnancy/' + r.id,
    ]),
    ...milk.map((m) => [
      m.updatedAt || m.createdAt,
      Milk,
      'blue',
      t(m.session) + ' · ' + number(m.quantity) + ' ' + t('litre'),
      '/milk/' + m.id,
    ]),
  ]
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 4)
  return (
    <section className="card panel">
      <h2>{t('recent')}</h2>
      {!rows.length && <EmptyState />}
      {rows.map(([time, Icon, tone, text, url]) => {
        const d = new Date(time)
        return (
          <Link key={url} className="flex items-center gap-3 mt-3 min-h-11 text-sm" to={url}>
            <span className={'tile ' + tone}>
              <Icon size={19} />
            </span>
            <span className="flex-1">{text}</span>
            <span className="text-xs text-muted">
              {dayKey(d) === now
                ? d.toLocaleTimeString(lang + '-IN', { hour: 'numeric', minute: '2-digit' })
                : format(dayKey(d), shortDate)}
            </span>
          </Link>
        )
      })}
    </section>
  )
}
export default function Dashboard() {
  const { t } = useLocale(),
    { cycles, now } = useFarm()
  const events = reminders(cycles, now)
  return (
    <div className="stack dashboard">
      <Welcome />
      <Stats dashboard />
      <Actions />
      <div className="dash-grid">
        <CollectionChart />
        <section className="card panel upcoming">
          <div className="page-heading">
            <h2>{t('upcoming')}</h2>
            <Link className="text-link" to="/pregnancy?reminders=all">
              {t('viewAll')}
              <ArrowRight size={16} />
            </Link>
          </div>
          {events.length ? (
            events
              .slice(0, 3)
              .map((item) => <ReminderRow key={item.cycle.id + item.key} item={item} />)
          ) : (
            <EmptyState message="noReminders" />
          )}
        </section>
      </div>
      <div className="dash-grid">
        <MilkOverview />
        <Recent />
      </div>
    </div>
  )
}
