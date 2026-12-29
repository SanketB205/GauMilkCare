import { useState } from 'react'
import { Plus } from 'lucide-react'
import { PageHeader, Button, FilterBar, SearchBar, Pagination } from '../../components/common/UI'
import { CowCard, HerdStats, StatusFilter } from '../../components/cows/CowCard'
import CowForm from '../../components/cows/CowForm'
import { useFarm } from '../../context/FarmContext'
import { useLocale } from '../../hooks/useLocale'
import { current, cowLabel } from '../../utils/farm'
export default function Cows() {
  const { t } = useLocale(),
    { cycles, cows } = useFarm()
  const [query, search] = useState(''),
    [status, filter] = useState(''),
    [form, set] = useState(false)
  const items = cows
    .map((c) => ({ ...c, status: current(cycles, c.id)?.status || 'none' }))
    .filter(
      (c) =>
        (!status || status === c.status) &&
        cowLabel(c).toLowerCase().includes(query.trim().toLowerCase()),
    )
  return (
    <div className="stack">
      <PageHeader title={t('herd')}>
        <Button icon={Plus} onClick={() => set(true)}>
          {t('addCow')}
        </Button>
      </PageHeader>
      <HerdStats />
      <FilterBar>
        <SearchBar value={query} onChange={search} />
        <StatusFilter cows value={status} onChange={filter} />
      </FilterBar>
      <Pagination items={items} key={query + status} empty="noCows">
        {(rows) => (
          <div className="cards">
            {rows.map((c) => (
              <CowCard key={c.id} cow={c} status={c.status} />
            ))}
          </div>
        )}
      </Pagination>
      {form && <CowForm close={() => set(false)} />}
    </div>
  )
}
