import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { LogOut } from 'lucide-react'
import { useLocale } from '../../hooks/useLocale'
import { useFarm } from '../../context/FarmContext'
import { useAuth } from '../../context/AuthContext'
import { authService } from '../../services/authService'
import { types } from '../../services/notificationService'
import { PageHeader, Button, FormActions, LanguageSelector } from '../../components/common/UI'
import {
  ProfileFields,
  PasswordFields,
  profileOnly as extract,
} from '../../components/common/AccountFields'

function Profile() {
  const { t } = useLocale(),
    { id } = useAuth(),
    { profile, commit } = useFarm()
  const form = useForm({ defaultValues: profile })
  function submit(values) {
    const next = extract(values)
    commit((data) => {
      authService.update(id, next)
      return { ...data, profile: next }
    })
  }
  return (
    <form className="card panel stack" noValidate onSubmit={form.handleSubmit(submit)}>
      <h2>{t('farmInfo')}</h2>
      <ProfileFields form={form} />
      <FormActions />
    </form>
  )
}
function ChangePassword() {
  const { t } = useLocale(),
    form = useForm()
  return (
    <details className="card panel">
      <summary>{t('change')}</summary>
      <form
        className="stack mt-3"
        noValidate
        onSubmit={form.handleSubmit(() => {
          form.reset()
          toast.success(t('simulated'))
        })}
      >
        <p className="text-muted text-sm">{t('demo')}</p>
        <PasswordFields mode="change" form={form} />
        <FormActions save="change" />
      </form>
    </details>
  )
}
export default function Settings({ profileOnly }) {
  const { t } = useLocale(),
    { preferences, commit } = useFarm(),
    { logout } = useAuth()
  return (
    <div className="stack">
      <PageHeader title={t(profileOnly ? 'profile' : 'settings')}>
        <Button variant="outline" icon={LogOut} onClick={logout}>
          {t('logout')}
        </Button>
      </PageHeader>
      <div className={profileOnly ? 'max-w-xl' : 'grid-two items-start'}>
        <Profile />
        {!profileOnly && (
          <div className="stack">
            <div className="card panel page-heading">
              <h2>{t('language')}</h2>
              <LanguageSelector />
            </div>
            <section className="card panel">
              <h2 className="mb-4">{t('preferences')}</h2>
              {types.map((k) => (
                <label className="flex gap-3 items-center min-h-12 cursor-pointer" key={k}>
                  <input
                    type="checkbox"
                    checked={preferences[k]}
                    onChange={(e) =>
                      commit((data) => ({
                        ...data,
                        preferences: { ...data.preferences, [k]: e.target.checked },
                      }))
                    }
                  />
                  {t(k)}
                </label>
              ))}
              <p className="text-sm text-muted mt-3">{t('simAlerts')}</p>
            </section>
            <ChangePassword />
          </div>
        )}
      </div>
    </div>
  )
}
