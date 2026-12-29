import { Input } from './UI'
import { useLocale } from '../../hooks/useLocale'
export const emailRules = {
  required: 'required',
  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'invalidEmail' },
}
export const profileOnly = ({ name, farm, email, phone }) => ({
  name: name.trim(),
  farm: farm.trim(),
  email: email.trim(),
  phone,
})
export function ProfileFields({
  form: {
    register,
    formState: { errors },
  },
}) {
  const { t } = useLocale()
  return (
    <>
      {['name', 'farm', 'phone', 'email'].map((key) => (
        <Input
          key={key}
          required
          label={t(key)}
          type={key === 'phone' ? 'tel' : key === 'email' ? 'email' : 'text'}
          maxLength={key === 'phone' ? 10 : 70}
          {...register(
            key,
            key === 'email'
              ? emailRules
              : key === 'phone'
                ? { required: 'required', pattern: { value: /^\d{10}$/, message: 'invalidPhone' } }
                : { required: 'required', validate: (v) => !!v.trim() || 'required' },
          )}
          error={errors[key]}
        />
      ))}
    </>
  )
}
export function PasswordFields({
  form: {
    register,
    formState: { errors },
    getValues,
  },
  mode,
}) {
  const { t } = useLocale()
  return (
    <>
      {mode === 'change' && (
        <Input
          required
          label={t('oldPassword')}
          type="password"
          autoComplete="current-password"
          {...register('current', { required: 'required' })}
          error={errors.current}
        />
      )}
      <Input
        required
        label={t(['reset', 'change'].includes(mode) ? 'newPassword' : 'password')}
        type="password"
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        {...register('password', {
          required: 'required',
          minLength: { value: 6, message: 'short' },
        })}
        error={errors.password}
      />
      {mode !== 'login' && (
        <Input
          required
          label={t('confirmPassword')}
          type="password"
          autoComplete="new-password"
          {...register('confirm', {
            required: 'required',
            validate: (v) => v === getValues('password') || 'mismatch',
          })}
          error={errors.confirm}
        />
      )}
    </>
  )
}
