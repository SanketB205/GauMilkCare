import { useForm } from 'react-hook-form'
import { Modal, FormActions, Select, DatePicker, Button } from '../common/UI'
import { useLocale } from '../../hooks/useLocale'
import { useFarm } from '../../context/FarmContext'
import { aiService } from '../../services/aiService'
import { addDays } from '../../utils/dates'
import { active, history } from '../../utils/farm'
export default function AIForm({ cowId, close }) {
  const { t, format } = useLocale(),
    { cows, cycles, commit, now } = useFarm()
  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { cowId: cowId || '', ai: now, check: addDays(now, 30) } })
  const { ai, cowId: id } = watch(),
    records = history(cycles, id),
    last = records.at(-1)
  function submit(values) {
    if (commit((data) => aiService.add(data, values))) close()
  }
  return (
    <Modal title={t('addAI')} close={close}>
      <form noValidate onSubmit={handleSubmit(submit)} className="space-y-4">
        {cows.length ? (
          <Select
            label={t('tag')}
            required
            options={[
              ['', t('chooseCow')],
              ...cows.map((c) => [c.id, [c.tag, c.name].filter(Boolean).join(' · ')]),
            ]}
            {...register('cowId', { required: 'required' })}
            error={errors.cowId}
          />
        ) : (
          <Button to="/cows" onClick={close}>
            {t('addCow')}
          </Button>
        )}
        {!!records.length && (
          <div className="space-y-1 bg-base rounded-xl p-3 text-sm">
            <h3>{t('aiHistory')}</h3>
            {records.map((r) => (
              <p key={r.id}>
                {format(r.ai)} · {t(r.status)}
              </p>
            ))}
          </div>
        )}
        {active(last) ? (
          <>
            <p>{t('openRecord')}</p>
            <Button to={'/pregnancy/' + last.id} onClick={close}>
              {t('details')}
            </Button>
          </>
        ) : (
          cows.length > 0 && (
            <>
              <DatePicker
                label={t('aiDate')}
                required
                max={now}
                {...register('ai', {
                  required: 'required',
                  max: { value: now, message: 'future' },
                  onChange: (e) => e.target.value && setValue('check', addDays(e.target.value, 30)),
                })}
                error={errors.ai}
              />
              <DatePicker
                label={t('checkDate')}
                required
                min={ai}
                {...register('check', {
                  required: 'required',
                  validate: (v) => v >= ai || 'invalidDates',
                })}
                error={errors.check}
              />
              <FormActions close={close} />
            </>
          )
        )}
      </form>
    </Modal>
  )
}
