import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Pencil, CheckCircle } from 'lucide-react'
import { Button, PageHeader, Details, StatusBadge, ProgressBar } from '../../components/common/UI'
import StatusForm from '../../components/pregnancy/StatusForm'
import { useLocale } from '../../hooks/useLocale'
import { useFarm } from '../../context/FarmContext'
import { cowLabel, progress, reminders, active } from '../../utils/farm'

export default function PregnancyDetails() {
  const { id } = useParams(),
    { t, format } = useLocale(),
    { cycles, cowById, now } = useFarm(),
    [mode, set] = useState()
  const r = cycles.find((c) => c.id === id)
  if (!r) return <Navigate replace to="/pregnancy" />
  const duration = progress(r, now),
    next = reminders([r], now)[0]
  return (
    <div className="stack">
      <PageHeader title={t('pregDetails')} back="/pregnancy" />
      <section className="card panel stack">
        <div className="page-heading">
          <Link className="text-link text-lg!" to={'/cows/' + r.cowId}>
            {cowLabel(cowById(r.cowId))}
          </Link>
          <StatusBadge status={r.status} />
        </div>
        {!!r.confirmation && <ProgressBar percent={duration.percent} />}
        <Details
          rows={[
            [t('aiDate'), format(r.ai)],
            [t('checkDate'), r.status === 'pending' ? format(r.check) : null],
            [t('conception'), r.status !== 'negative' ? format(r.conception) : null],
            [t('confirmDate'), format(r.confirmation)],
            [t('duration'), r.confirmation ? t('elapsed', duration) : null],
            [t('due'), r.status !== 'negative' ? format(r.due) : null],
            [t('endDate'), r.end ? format(r.end) : null],
            [t('nextEvent'), next && t(next.key) + ' · ' + format(next.date)],
          ]}
        />
        {active(r) && (
          <div className="flex gap-3 flex-wrap">
            {r.status === 'pending' ? (
              <Button icon={CheckCircle} onClick={() => set('pregnant')}>
                {t('confirmPreg')}
              </Button>
            ) : (
              <>
                <Button onClick={() => set('completed')}>{t('markComplete')}</Button>
                <Button variant="outline" onClick={() => set('ended')}>
                  {t('markEnd')}
                </Button>
              </>
            )}
            <Button variant="outline" onClick={() => set('status')}>
              {t('updateStatus')}
            </Button>
            <Button variant="outline" icon={Pencil} onClick={() => set('edit')}>
              {t('editDates')}
            </Button>
          </div>
        )}
      </section>
      {mode && (
        <StatusForm
          record={r}
          initial={mode === 'status' ? undefined : mode}
          close={() => set(null)}
        />
      )}
    </div>
  )
}
