import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Syringe } from 'lucide-react'
import { PageHeader, Button, FilterBar, SearchBar, Pagination } from '../../components/common/UI'
import { HerdStats, StatusFilter } from '../../components/cows/CowCard'
import { ReminderRow } from '../../components/notifications/NotificationItem'
import PregnancyCard from '../../components/pregnancy/PregnancyCard'
import AIForm from '../../components/pregnancy/AIForm'
import { useFarm } from '../../context/FarmContext'
import { useLocale } from '../../hooks/useLocale'
import { cowLabel, reminders, active } from '../../utils/farm'

export default function Pregnancy() {
  const { t } = useLocale(),
    { cycles, cowById, now } = useFarm(),
    [params] = useSearchParams()
  const [query, search] = useState(''),
    [status, filter] = useState(''),
    [form, set] = useState(false)
  const matches = (r) =>
    (!status || status === r.status) &&
    cowLabel(cowById(r.cowId)).toLowerCase().includes(query.trim().toLowerCase())
  const items = cycles
    .filter(matches)
    .sort((a, b) => Number(active(b)) - Number(active(a)) || b.ai.localeCompare(a.ai))
  if (params.has('reminders'))
    return (
      <div className="stack">
        <PageHeader title={t('upcoming')} back="/pregnancy" />
        <div className="card panel">
          <Pagination items={reminders(cycles, now)} empty="noReminders">
            {(list) =>
              list.map((item) => <ReminderRow key={item.key + item.cycle.id} item={item} />)
            }
          </Pagination>
        </div>
      </div>
    )
  return (
    <div className="stack">
      <PageHeader title={t('track')}>
        <Button icon={Syringe} onClick={() => set(true)}>
          {t('addAI')}
        </Button>
      </PageHeader>
      <HerdStats pregnancy />
      <FilterBar>
        <SearchBar value={query} onChange={search} />
        <StatusFilter value={status} onChange={filter} />
      </FilterBar>
      <Pagination items={items} key={query + status} empty="noPreg">
        {(rows) => (
          <div className="cards">
            {rows.map((r) => (
              <PregnancyCard key={r.id} record={r} />
            ))}
          </div>
        )}
      </Pagination>
      {form && <AIForm close={() => set(false)} />}
    </div>
  )
}
