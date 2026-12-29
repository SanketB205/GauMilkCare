import { useState } from 'react'
import { Link, useParams, useNavigate, Navigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import {
  Button,
  DatePicker,
  DataTable,
  PageHeader,
  Select,
  FilterBar,
  Details,
  Pagination,
  ConfirmDialog,
} from '../../components/common/UI'
import { MilkOverview, Stats } from '../../components/dashboard/Overview'
import { MilkRecordCard, MilkActions, Session } from '../../components/milk/MilkRecordCard'
import MilkForm from '../../components/milk/MilkForm'
import { quality, milkService } from '../../services/milkService'
import { useFarm } from '../../context/FarmContext'
import { useLocale } from '../../hooks/useLocale'
import { money, number } from '../../utils/dates'
import { amount } from '../../utils/farm'

export default function Milk() {
  const { id } = useParams(),
    navigate = useNavigate(),
    { milk, commit, now } = useFarm(),
    { t, format } = useLocale()
  const [date, setDate] = useState(''),
    [session, setSession] = useState(''),
    [edit, setEdit] = useState(),
    [remove, setRemove] = useState()
  const record = milk.find((m) => m.id === id)
  if (id && !record) return <Navigate replace to="/milk" />
  const list = milk
    .filter((m) => (!date || m.date === date) && (!session || m.session === session))
    .sort((a, b) => b.date.localeCompare(a.date) || a.session.localeCompare(b.session))
  const actions = { onEdit: setEdit, onDelete: setRemove }
  function confirm() {
    if (commit((data) => milkService.remove(data, remove.id), 'deleted')) {
      setRemove(null)
      if (id) navigate('/milk', { replace: true })
    }
  }
  const litre = t('litre')
  return (
    <div className="stack">
      {record ? (
        <>
          <PageHeader back="/milk" title={t('milkDetails')}>
            <MilkActions {...actions} record={record} />
          </PageHeader>
          <div className="card panel">
            <Details
              rows={[
                [t('date'), format(record.date)],
                [t('session'), <Session key="session" record={record} />],
                [t('quantity'), number(record.quantity) + ' ' + litre],
                [t('price'), record.price != null ? money(record.price) : null],
                [t('amount'), money(amount(record))],
                ...Object.entries(quality).map(([key, unit]) => [
                  t(key),
                  record[key] != null ? number(record[key]) + unit : null,
                ]),
              ]}
            />
          </div>
          <MilkOverview date={record.date} />
        </>
      ) : (
        <>
          <PageHeader title={t('milkRecords')}>
            <Button icon={Plus} onClick={() => setEdit({})}>
              {t('addMilk')}
            </Button>
          </PageHeader>
          <Stats />
          <section className="card panel stack">
            <FilterBar>
              <DatePicker
                label={t('date')}
                max={now}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <Select
                label={t('session')}
                options={['', 'morning', 'evening'].map((key) => [key, t(key || 'all')])}
                value={session}
                onChange={(e) => setSession(e.target.value)}
              />
              <Button
                variant="outline"
                onClick={() => {
                  setSession('')
                  setDate('')
                }}
              >
                {t('clear')}
              </Button>
            </FilterBar>
            {date && <MilkOverview date={date} />}
            <Pagination key={date + session} items={list} size={10} empty="noMilk">
              {(items) => (
                <DataTable
                  headers={['date', 'session', 'quantity', 'price', 'amount', 'actions'].map((k) =>
                    t(k),
                  )}
                  rows={items.map((r) => ({
                    id: r.id,
                    record: r,
                    cells: [
                      <Link key="date" className="text-link" to={'/milk/' + r.id}>
                        {format(r.date)}
                      </Link>,
                      <Session key="session" record={r} />,
                      number(r.quantity) + ' ' + litre,
                      money(r.price),
                      money(amount(r)),
                      <MilkActions key="actions" record={r} {...actions} />,
                    ],
                  }))}
                  renderCard={(row) => <MilkRecordCard {...actions} record={row.record} />}
                />
              )}
            </Pagination>
          </section>
          {!date && <MilkOverview />}
        </>
      )}
      {edit && <MilkForm date={date} record={edit.id ? edit : null} close={() => setEdit(null)} />}
      {remove && (
        <ConfirmDialog
          title={t('deleteMilk')}
          body={
            format(remove.date) +
            ' · ' +
            t(remove.session) +
            ' · ' +
            number(remove.quantity) +
            ' ' +
            litre
          }
          close={() => setRemove(null)}
          confirm={confirm}
          danger
        />
      )}
    </div>
  )
}
