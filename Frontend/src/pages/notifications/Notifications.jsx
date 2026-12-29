import { useState } from 'react'
import { CheckCheck } from 'lucide-react'
import { useFarm } from '../../context/FarmContext'
import { useLocale } from '../../hooks/useLocale'
import { notificationService } from '../../services/notificationService'
import { PageHeader, Button } from '../../components/common/UI'
import { NotificationList } from '../../components/notifications/NotificationItem'
export default function Notifications() {
  const { commit, unread } = useFarm(),
    { t } = useLocale(),
    [filter, set] = useState('')
  return (
    <div className="card panel stack">
      <PageHeader title={t('history')}>
        <Button
          variant="outline"
          icon={CheckCheck}
          disabled={!unread}
          onClick={() => commit((data) => notificationService.read(data), null)}
        >
          {t('markAll')}
        </Button>
      </PageHeader>
      <div className="flex gap-2 flex-wrap">
        {['', 'unread', 'read'].map((key) => (
          <Button
            key={key}
            variant={key === filter ? 'primary' : 'outline'}
            aria-pressed={filter === key}
            onClick={() => set(key)}
          >
            {t(key || 'all')}
            {key === 'unread' ? ' (' + unread + ')' : ''}
          </Button>
        ))}
      </div>
      <div>
        <NotificationList filter={filter} />
      </div>
    </div>
  )
}
