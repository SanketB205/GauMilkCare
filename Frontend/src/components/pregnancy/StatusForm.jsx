import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Modal, Select, DatePicker, FormActions, ConfirmDialog } from '../common/UI'
import { useLocale } from '../../hooks/useLocale'
import { useFarm } from '../../context/FarmContext'
import { pregnancyService, transitions } from '../../services/pregnancyService'
import { cowLabel } from '../../utils/farm'

export default function StatusForm({ record, close, initial }) {
  const { t } = useLocale(),
    { now, commit, cowById } = useFarm()
  const [pending, setPending] = useState()
  const editing = initial === 'edit',
    options = transitions[record.status] || []
  const {
    register,
    watch,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    shouldUnregister: true,
    defaultValues: {
      status: editing ? record.status : initial || options[0],
      confirmation: record.confirmation || now,
      check: record.check,
      conception: record.conception,
      due: record.due,
      end: now,
    },
  })
  const status = editing ? record.status : watch('status'),
    conception = watch('conception')
  function save(values) {
    if (commit((data) => pregnancyService.save(data, record.id, values))) close()
    else setPending(null)
  }
  const field = (key, label, min, max, onChange) => (
    <DatePicker
      required
      label={t(label)}
      min={min}
      max={max}
      {...register(key, {
        required: 'required',
        onChange,
        validate: (v) => ((!min || v >= min) && (!max || v <= max)) || 'invalidDates',
      })}
      error={errors[key]}
    />
  )
  return (
    <>
      <Modal title={t(editing ? 'editDates' : 'updateStatus')} close={close}>
        <form
          noValidate
          className="space-y-4"
          onSubmit={handleSubmit((values) => (editing ? save(values) : setPending(values)))}
        >
          <h3>{cowLabel(cowById(record.cowId))}</h3>
          {!editing && (
            <Select
              label={t('status')}
              options={options.map((s) => [s, t(s)])}
              {...register('status')}
            />
          )}
          {status === 'pending' && field('check', 'checkDate', record.ai)}
          {status === 'pregnant' && field('confirmation', 'confirmDate', record.ai, now)}
          {['pending', 'pregnant'].includes(status) && (
            <>
              {field(
                'conception',
                'conception',
                undefined,
                now,
                (e) => e.target.value && setValue('due', pregnancyService.estimate(e.target.value)),
              )}
              {field('due', 'due', conception)}
            </>
          )}
          {['completed', 'ended'].includes(status) &&
            field('end', 'endDate', record.confirmation, now)}
          <FormActions close={close} />
        </form>
      </Modal>
      {pending && (
        <ConfirmDialog
          title={t('confirmStatus')}
          body={cowLabel(cowById(record.cowId)) + ' · ' + t(pending.status)}
          confirm={() => save(pending)}
          close={() => setPending(null)}
        />
      )}
    </>
  )
}
