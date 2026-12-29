import { CowIcon, StatusBadge, Button, StatCard, Select } from '../common/UI'
import { HeartPulse, CalendarClock, Clock3, ArrowRight } from 'lucide-react'
import { useLocale } from '../../hooks/useLocale'
import { useFarm } from '../../context/FarmContext'
import { counts, states } from '../../utils/farm'
export function CowPhoto({ cow }) {
  return cow.photo ? (
    <img src={cow.photo} alt={cow.tag} className="size-16 rounded-xl object-cover" />
  ) : (
    <span className="tile green size-16!">
      <CowIcon size={36} />
    </span>
  )
}
export function CowCard({ cow, status }) {
  const { t } = useLocale()
  return (
    <article className="card panel stack">
      <div className="flex gap-4 items-center">
        <CowPhoto cow={cow} />
        <div>
          <h2>{cow.tag}</h2>
          <p className="text-muted text-sm mt-1">
            {[cow.name, cow.breed].filter(Boolean).join(' · ')}
          </p>
        </div>
      </div>
      <div>
        <StatusBadge status={status} />
      </div>
      <Button className="mt-auto" variant="outline" to={'/cows/' + cow.id}>
        {t('details')} <ArrowRight size={16} />
      </Button>
    </article>
  )
}
export function HerdStats({ pregnancy }) {
  const { t } = useLocale(),
    { cycles, cows, now } = useFarm(),
    { pregnant, pending, upcoming } = counts(cycles, now)
  return (
    <div className="stats three">
      {!pregnancy && <StatCard icon={CowIcon} label={t('totalCows')} value={cows.length} />}
      <StatCard icon={HeartPulse} tone="rose" label={t('pregnantCows')} value={pregnant} />
      <StatCard icon={Clock3} tone="amber" label={t('pendingCount')} value={pending} />
      {pregnancy && (
        <StatCard icon={CalendarClock} tone="blue" label={t('upcomingCount')} value={upcoming} />
      )}
    </div>
  )
}
export function StatusFilter({ value, onChange, cows }) {
  const { t } = useLocale()
  return (
    <Select
      label={t('status')}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      options={['', ...states, ...(cows ? ['none'] : [])].map((k) => [k, t(k || 'all')])}
    />
  )
}
