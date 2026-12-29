import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import hi from './hi.json'
import mr from './mr.json'
export const languages = { en: 'English', hi: 'हिन्दी', mr: 'मराठी' }
i18n.on('languageChanged', (lang) => {
  document.documentElement.lang = lang
  localStorage.setItem('gau.language', lang)
})
i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, hi: { translation: hi }, mr: { translation: mr } },
  lng: localStorage.getItem('gau.language') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})
export default i18n
