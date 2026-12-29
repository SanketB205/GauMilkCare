import { Link } from 'react-router-dom'
import { CalendarCheck, HeartPulse, CalendarDays, HeartHandshake, Check } from 'lucide-react'
import { useFarm } from '../../context/FarmContext'
import { useLocale } from '../../hooks/useLocale'
import { notificationService } from '../../services/notificationService'
import { cowLabel } from '../../utils/farm'
import { daysBetween, shortDate } from '../../utils/dates'
import { IconButton, EmptyState, Pagination } from '../common/UI'

function EventIcon({ type }) {
  const [Icon, tone] = {
    check: [CalendarCheck, 'amber'],
    confirmed: [HeartPulse, 'green'],
    milestone: [CalendarDays, 'violet'],
    delivery: [HeartHandshake, 'rose'],
  }[type]
  return (
    <span className={'tile ' + tone}>
      <Icon size={22} />
    </span>
  )
}
export function ReminderRow({ item }) {
  const { now, cowById } = useFarm(),
    { t, format } = useLocale()
  const { key, cycle, date } = item,
    days = daysBetween(now, date)
  return (
    <Link
      to={'/pregnancy/' + cycle.id}
      className="flex gap-3 items-center py-4 min-h-[84px] border-b last:border-0 border-line"
    >
      <EventIcon type={key} />
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-sm">{t(key)}</div>
        <div className="text-muted text-[13px] mt-1">{cowLabel(cowById(cycle.cowId))}</div>
      </div>
      <div
        className={
          'badge ' + (days < 0 ? 'rose' : days === 0 ? 'amber' : days === 1 ? 'blue' : 'gray')
        }
      >
        {days === 0 ? t('today') : days === 1 ? t('tomorrow') : format(date, shortDate)}
      </div>
    </Link>
  )
}
function NotificationItem({ item: n, close }) {
  const { cowById, cycles, commit } = useFarm(),
    { t, format } = useLocale()
  const r = cycles.find((r) => r.id === n.cycleId)
  if (!r) return null
  const read = () => commit((data) => notificationService.read(data, n.id), null)
  return (
    <div className="flex items-center justify-between gap-1 py-3 border-b border-line last:border-0">
      <Link
        className="flex items-start gap-3 flex-1"
        onClick={() => {
          if (!n.read) read()
          close?.()
        }}
        to={'/pregnancy/' + r.id}
      >
        <EventIcon type={n.key} />
        <div>
          <div className="text-sm font-semibold flex gap-2 items-center">
            {!n.read && (
              <span aria-label={t('unread')} className="size-2 rounded-full bg-primary shrink-0" />
            )}
            {t(n.key)}
          </div>
          <p className="text-[13px] text-muted mt-1">
            {t(n.key + 'Message', {
              cow: cowLabel(cowById(r.cowId)),
              month: n.month,
              date: format(n.due),
            })}
          </p>
          <div className="text-xs mt-1 text-muted">
            {format(n.date)} · {n.time}
          </div>
        </div>
      </Link>
      {!n.read && <IconButton icon={Check} onClick={read} label={t('markRead')} />}
    </div>
  )
}
export function NotificationList({ limit, filter, close }) {
  const { alerts } = useFarm()
  const items = alerts.filter((n) => !filter || (filter === 'read') === n.read)
  const rows = (list) => list.map((n) => <NotificationItem key={n.id} item={n} close={close} />)
  if (!items.length) return <EmptyState message="noAlerts" />
  return limit ? (
    rows(items.slice(0, limit))
  ) : (
    <Pagination items={items} key={filter} size={10}>
      {rows}
    </Pagination>
  )
}
