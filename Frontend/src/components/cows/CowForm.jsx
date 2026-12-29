import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Modal, Input, FormActions, Button } from '../common/UI'
import { useFarm } from '../../context/FarmContext'
import { useLocale } from '../../hooks/useLocale'
import { cowService } from '../../services/cowService'
async function resize(file) {
  if (!file.type.startsWith('image/')) throw Error()
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 420 / Math.max(bitmap.width, bitmap.height))
  canvas.width = bitmap.width * scale
  canvas.height = bitmap.height * scale
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/webp', 0.8)
}
export default function CowForm({ record, close }) {
  const { t } = useLocale(),
    { commit } = useFarm(),
    [photo, setPhoto] = useState(record?.photo || ''),
    [loading, busy] = useState(false),
    [error, setError] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: record })
  async function preview(e) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    busy(true)
    setError(false)
    try {
      setPhoto(await resize(file))
    } catch {
      setError(true)
    } finally {
      busy(false)
    }
  }
  const submit = (values) => {
    if (commit((data) => cowService.save(data, { ...values, photo }))) close()
  }
  return (
    <Modal title={t(record ? 'editCow' : 'addCow')} close={close}>
      <form noValidate className="space-y-4" onSubmit={handleSubmit(submit)}>
        <Input
          label={t('tag')}
          required
          maxLength={30}
          {...register('tag', { required: 'required', validate: (v) => !!v.trim() || 'required' })}
          error={errors.tag}
        />
        <div className="grid-two">
          <Input label={t('cowName')} maxLength={50} {...register('name')} />
          <Input label={t('breed')} maxLength={50} {...register('breed')} />
        </div>
        <div>
          <div className="font-semibold text-sm mb-2">{t('photo')}</div>
          <div className="flex flex-wrap gap-2 items-center">
            {photo && (
              <img alt={t('photo')} src={photo} className="size-16 object-cover rounded-lg" />
            )}
            <label className="btn outline relative cursor-pointer focus-within:ring-2">
              {t('upload')}
              <input
                className="absolute inset-0 cursor-pointer opacity-0"
                type="file"
                accept="image/*"
                disabled={loading}
                onChange={preview}
              />
            </label>
            {photo && (
              <Button variant="outline" onClick={() => setPhoto('')}>
                {t('remove')}
              </Button>
            )}
          </div>
          {error && (
            <p role="alert" className="text-red-700">
              {t('invalidPhoto')}
            </p>
          )}
        </div>
        <Input type="textarea" label={t('notes')} maxLength={700} {...register('notes')} />
        <FormActions close={close} busy={loading} />
      </form>
    </Modal>
  )
}
