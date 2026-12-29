import { createContext, useContext, useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from './AuthContext'
import { store } from '../services/store'
import { today } from '../utils/dates'
import { notificationService } from '../services/notificationService'
import { useLocale } from '../hooks/useLocale'
const FarmContext = createContext(null)
export const useFarm = () => useContext(FarmContext)
export function FarmProvider({ children }) {
  const { id } = useAuth(),
    { t } = useLocale()
  const [now, setNow] = useState(today),
    [data, setData] = useState(() => store.load(id))
  useEffect(() => {
    const timer = setInterval(() => setNow(today()), 30000)
    const reload = (e) => {
      if (e.key === 'gau.data.' + id) setData(store.load(id))
    }
    window.addEventListener('storage', reload)
    return () => {
      clearInterval(timer)
      window.removeEventListener('storage', reload)
    }
  }, [id])
  const alerts = notificationService.generate(data, now)
  useEffect(() => {
    if (alerts.some((n) => !data.alerts.some((old) => old.id === n.id))) {
      const fresh = { ...data, alerts }
      try {
        store.save(id, fresh)
        setData(fresh)
      } catch {
        toast.error(t('storageError'))
      }
    }
  }, [data, alerts, id, t])
  function commit(action, message = 'saved') {
    try {
      const current = store.load(id)
      const next = action({ ...current, alerts: notificationService.generate(current, now) })
      next.alerts = notificationService.generate(next, now)
      store.save(id, next)
      setData(next)
      toast.remove('farm-error')
      if (message) toast.success(t(message))
      return true
    } catch (e) {
      toast.error(
        t(e.name === 'QuotaExceededError' ? 'storageError' : e.message, {
          defaultValue: t('error'),
        }),
        { id: 'farm-error' },
      )
      return false
    }
  }
  const cowById = (key) => data.cows.find((c) => c.id === key)
  return (
    <FarmContext.Provider
      value={{
        ...data,
        now,
        commit,
        cowById,
        alerts,
        unread: alerts.filter((a) => !a.read).length,
      }}
    >
      {children}
    </FarmContext.Provider>
  )
}
