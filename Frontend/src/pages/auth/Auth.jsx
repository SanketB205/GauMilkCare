import { useState } from 'react'
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { useLocale } from '../../hooks/useLocale'
import { authService } from '../../services/authService'
import { Button, LanguageSelector, Input } from '../../components/common/UI'
import { ThemeToggle } from '../../components/common/ThemeToggle'
import { Logo } from '../../components/layout/Logo'
import {
  ProfileFields,
  PasswordFields,
  emailRules,
  profileOnly,
} from '../../components/common/AccountFields'

export default function Auth({ mode }) {
  const { t } = useLocale(),
    { login, registerUser, id } = useAuth(),
    navigate = useNavigate(),
    location = useLocation()
  const form = useForm(),
    {
      register,
      handleSubmit,
      formState: { errors },
    } = form
  const [error, setError] = useState('')
  const signIn = mode === 'login',
    signup = mode === 'register',
    forgot = mode === 'forgot'
  if (id && signIn) return <Navigate to="/" replace />
  function submit(values) {
    try {
      if (signIn) {
        login(values.identifier, values.remember)
        navigate(location.state?.from || '/', { replace: true })
      } else if (signup) {
        registerUser(profileOnly(values))
        navigate('/', { replace: true })
      } else if (forgot) {
        authService.reset(values.email)
        navigate('/reset-password')
      } else {
        toast.success(t('simulated'))
        navigate('/login')
      }
    } catch (e) {
      setError(e.name === 'QuotaExceededError' ? 'storageError' : e.message)
    }
  }
  return (
    <main className="auth">
      <div className="card panel w-full max-w-md">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Logo />
          <div className="auth-tools flex items-center">
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </div>
        <p className="text-muted text-sm mt-2">{t('tagline')}</p>
        <h1 className="mt-6 mb-4">{t(mode)}</h1>
        <form className="space-y-4" noValidate onSubmit={handleSubmit(submit)}>
          {signup && <ProfileFields form={form} />}
          {forgot && (
            <Input
              label={t('email')}
              type="email"
              required
              {...register('email', emailRules)}
              error={errors.email}
            />
          )}
          {signIn && (
            <Input
              autoComplete="username"
              label={t('identifier')}
              required
              {...register('identifier', {
                required: 'required',
                validate: (v) =>
                  emailRules.pattern.value.test(v) || /^\d{10}$/.test(v) || 'invalidUser',
              })}
              error={errors.identifier}
            />
          )}
          {!forgot && <PasswordFields form={form} mode={mode} />}
          {signIn && (
            <div className="flex flex-wrap items-center justify-between gap-1 text-sm">
              <label className="flex items-center gap-2 min-h-11">
                <input type="checkbox" {...register('remember')} />
                {t('remember')}
              </label>
              <Link className="text-link" to="/forgot-password">
                {t('forgot')}
              </Link>
            </div>
          )}
          <div className="rounded-xl bg-green-50 p-3 text-sm text-primary-dark">
            {t('demo')}
            {signIn && <div className="mt-1 font-semibold">rajesh@example.com</div>}
          </div>
          {error && (
            <p className="text-red-700" role="alert">
              {t(error)}
            </p>
          )}
          <Button type="submit" className="w-full">
            {t(forgot ? 'reset' : mode)}
          </Button>
        </form>
        <div className="text-center mt-2">
          <Link className="text-link" to={signIn ? '/register' : '/login'}>
            {t(signIn ? 'signup' : 'backLogin')}
          </Link>
        </div>
      </div>
    </main>
  )
}
