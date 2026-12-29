import { Pencil, Trash2, Sun, Moon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { IconButton } from '../common/UI'
import { useLocale } from '../../hooks/useLocale'
import { money, number } from '../../utils/dates'
import { amount } from '../../utils/farm'
export function MilkActions({ record, onEdit, onDelete }) {
  const { t } = useLocale()
  return (
    <div className="flex items-center">
      <IconButton icon={Pencil} label={t('edit')} onClick={() => onEdit(record)} />
      <IconButton icon={Trash2} label={t('delete')} onClick={() => onDelete(record)} />
    </div>
  )
}
export function Session({ record }) {
  const { t } = useLocale(),
    morning = record.session === 'morning',
    Icon = morning ? Sun : Moon
  return (
    <span className={'badge ' + (morning ? 'amber' : 'violet')}>
      <Icon size={15} />
      {t(record.session)}
    </span>
  )
}
export function MilkRecordCard(props) {
  const { format, t } = useLocale(),
    { record: r } = props
  return (
    <div className="flex flex-wrap justify-between items-center gap-1">
      <Link className="flex-1" to={'/milk/' + r.id}>
        <div className="text-sm mb-1">{format(r.date)}</div>
        <Session record={r} />
        <div className="font-semibold mt-1">
          {number(r.quantity)} {t('litre')} · {money(amount(r))}
        </div>
      </Link>
      <div className="flex flex-col items-center">
        <MilkActions {...props} />
        <Link className="text-link" to={'/milk/' + r.id}>
          {t('details')}
        </Link>
      </div>
    </div>
  )
}
