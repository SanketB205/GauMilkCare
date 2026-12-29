import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Sun, Moon } from 'lucide-react'
import { useLocale } from '../../hooks/useLocale'
import { useFarm } from '../../context/FarmContext'
import { milkService, quality } from '../../services/milkService'
import { Modal, Input, DatePicker, FormActions } from '../common/UI'
import { amount } from '../../utils/farm'
import { money } from '../../utils/dates'

export default function MilkForm({ close, record, date }) {
  const { now, milk, commit } = useFarm(),
    { t } = useLocale()
  const day = date || now
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: record || {
      date: day,
      session: milk.some((m) => m.date === day && m.session === 'morning') ? 'evening' : 'morning',
    },
  })
  const [expanded, setExpanded] = useState(false)
  const { price, quantity, session, date: selectedDate } = watch()
  const existing = milk.find(
    (m) => m.date === selectedDate && m.session === session && m.id !== record?.id,
  )
  function submit(values) {
    if (commit((data) => milkService.save(data, values))) close()
  }
  function numeric(key, unit, max = 99999) {
    const min = key === 'quantity' ? 0.01 : key === 'temperature' ? -50 : 0
    return (
      <Input
        key={key}
        label={t(key) + (unit ? ' (' + unit + ')' : '')}
        type="number"
        required={key === 'quantity'}
        step="0.01"
        min={min}
        max={max}
        inputMode="decimal"
        {...register(key, {
          required: key === 'quantity' ? 'required' : false,
          min: { value: min, message: 'invalidNumber' },
          max: { value: max, message: 'invalidNumber' },
          validate: (v) =>
            v == null || v === '' || /^[-]?\d*(\.\d{1,2})?$/.test(String(v)) || 'decimals',
        })}
        error={errors[key]}
      />
    )
  }
  return (
    <Modal title={t(record ? 'editMilk' : 'addMilk')} close={close}>
      <form
        noValidate
        onSubmit={handleSubmit(submit, (invalid) => {
          if (Object.keys(quality).some((k) => invalid[k])) setExpanded(true)
        })}
        className="space-y-4"
      >
        <DatePicker
          required
          label={t('date')}
          max={now}
          {...register('date', { required: 'required', max: { value: now, message: 'future' } })}
          error={errors.date}
        />
        <fieldset>
          <legend className="text-sm font-semibold mb-2">{t('session')} *</legend>
          <div className="grid grid-cols-2 gap-3">
            {[
              ['morning', Sun],
              ['evening', Moon],
            ].map(([key, Icon]) => (
              <button
                key={key}
                type="button"
                className={
                  'flex justify-center items-center gap-2 min-h-14 rounded-xl text-sm font-semibold border ' +
                  (key === session ? 'bg-green-50 border-primary text-primary-dark' : 'border-line')
                }
                aria-pressed={key === session}
                onClick={() => setValue('session', key)}
              >
                <Icon
                  className={key === 'morning' ? 'text-amber-500' : 'text-indigo-500'}
                  size={21}
                />
                {t(key)}
              </button>
            ))}
          </div>
        </fieldset>
        {existing && (
          <div className="rounded-xl px-3 bg-amber-50 text-sm text-amber-900">
            {t('recordExists')}{' '}
            <Link className="text-link" to={'/milk/' + existing.id} onClick={close}>
              {t('details')}
            </Link>
          </div>
        )}
        <div className="grid-two">
          {numeric('quantity', t('litre'))}
          {numeric('price', '₹')}
        </div>
        <div className="flex flex-wrap justify-between gap-2 rounded-xl bg-green-50 text-primary-dark p-4">
          <span>{t('amount')}</span>
          <strong>
            {price == null || price === '' || !quantity
              ? t('unavailable')
              : money(amount({ price, quantity }))}
          </strong>
        </div>
        <details open={expanded} onToggle={(e) => setExpanded(e.currentTarget.open)}>
          <summary className="text-sm">{t('qualityMore')}</summary>
          <div className="grid-two mt-3">
            {Object.entries(quality).map(([k, unit]) => numeric(k, unit, k === 'clr' ? 200 : 100))}
          </div>
        </details>
        <FormActions close={close} />
      </form>
    </Modal>
  )
}
