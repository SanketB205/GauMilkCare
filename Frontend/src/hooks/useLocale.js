import { useTranslation } from 'react-i18next'
import { dateText } from '../utils/dates'
export function useLocale() {
  const { t, i18n } = useTranslation()
  return { t, lang: i18n.language, format: (key, opts) => dateText(key, i18n.language, opts) }
}
