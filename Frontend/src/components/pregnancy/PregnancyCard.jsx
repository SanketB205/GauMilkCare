import { StatusBadge, ProgressBar, Button, Details } from '../common/UI'
import { useLocale } from '../../hooks/useLocale'
import { useFarm } from '../../context/FarmContext'
import { cowLabel, progress } from '../../utils/farm'
export default function PregnancyCard({ record: r }) {
  const { t, format } = useLocale(),
    { now, cowById } = useFarm()
  const duration = progress(r, now)
  return (
    <article className="card panel stack">
      <h2>{cowLabel(cowById(r.cowId))}</h2>
      <div>
        <StatusBadge status={r.status} />
      </div>
      <Details
        rows={[
          [t('aiDate'), format(r.ai)],
          [t('checkDate'), r.status === 'pending' ? format(r.check) : null],
          [t('duration'), r.confirmation ? t('elapsed', duration) : null],
          [t('due'), r.status === 'pregnant' ? format(r.due) : null],
          [t('endDate'), r.end ? format(r.end) : null],
        ]}
      />
      {r.confirmation && <ProgressBar percent={duration.percent} />}
      <Button variant="outline" className="mt-auto" to={'/pregnancy/' + r.id}>
        {t('details')}
      </Button>
    </article>
  )
}
