import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Pencil, Syringe, HeartPulse, Trash2 } from 'lucide-react'
import {
  PageHeader,
  Button,
  StatusBadge,
  Details,
  EmptyState,
  ConfirmDialog,
} from '../../components/common/UI'
import { CowPhoto } from '../../components/cows/CowCard'
import CowForm from '../../components/cows/CowForm'
import AIForm from '../../components/pregnancy/AIForm'
import StatusForm from '../../components/pregnancy/StatusForm'
import { cowService } from '../../services/cowService'
import { useFarm } from '../../context/FarmContext'
import { useLocale } from '../../hooks/useLocale'
import { active, history } from '../../utils/farm'
export default function CowDetails() {
  const { id } = useParams(),
    navigate = useNavigate(),
    { t, format } = useLocale(),
    { cowById, commit, cycles } = useFarm()
  const [modal, set] = useState(''),
    close = () => set('')
  const cow = cowById(id),
    all = history(cycles, id),
    latest = all.at(-1)
  if (!cow) return <Navigate to="/cows" replace />
  const confirmed = all.filter((r) => r.confirmation)
  return (
    <div className="stack">
      <PageHeader title={t('cowProfile')} back="/cows">
        <Button icon={Pencil} variant="outline" onClick={() => set('cow')}>
          {t('editCow')}
        </Button>
      </PageHeader>
      <div className="card panel stack">
        <div className="flex flex-wrap items-center gap-4">
          <CowPhoto cow={cow} />
          <div className="flex-1">
            <h1>{cow.tag}</h1>
            {cow.name}
          </div>
          <StatusBadge status={latest?.status || 'none'} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button icon={Syringe} onClick={() => set('ai')}>
            {t('addAI')}
          </Button>
          {active(latest) && (
            <Button icon={HeartPulse} variant="outline" onClick={() => set('status')}>
              {t('updateStatus')}
            </Button>
          )}
        </div>
        <h2>{t('overview')}</h2>
        <Details
          rows={[
            [t('breed'), cow.breed || '—'],
            [t('notes'), cow.notes || '—'],
          ]}
        />
      </div>
      <div className="grid-two">
        {[
          [all, 'aiHistory'],
          [confirmed, 'pregHistory'],
        ].map(([records, key]) => (
          <section className="card panel" key={key}>
            <h2>{t(key)}</h2>
            {!records.length ? (
              <EmptyState />
            ) : (
              records.map((r) => (
                <Link
                  className="flex items-center justify-between gap-2 my-2 min-h-12 text-primary font-semibold text-sm"
                  to={'/pregnancy/' + r.id}
                  key={r.id}
                >
                  {format(key === 'aiHistory' ? r.ai : r.confirmation)}
                  <StatusBadge status={r.status} />
                </Link>
              ))
            )}
          </section>
        ))}
      </div>
      <Button
        variant="outline"
        className="self-start text-red-700!"
        icon={Trash2}
        onClick={() => set('delete')}
      >
        {t('deleteCow')}
      </Button>
      {modal === 'cow' && <CowForm record={cow} close={close} />}
      {modal === 'ai' && <AIForm cowId={id} close={close} />}
      {modal === 'status' && <StatusForm record={latest} close={close} />}
      {modal === 'delete' && (
        <ConfirmDialog
          title={t('deleteCow')}
          body={t('cowWarning', { tag: cow.tag })}
          danger
          close={close}
          confirm={() => {
            if (commit((data) => cowService.remove(data, id), 'deleted'))
              navigate('/cows', { replace: true })
          }}
        />
      )}
    </div>
  )
}
