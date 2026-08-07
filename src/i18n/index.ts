import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '@/i18n/locales/en'
import id from '@/i18n/locales/id'

export const supportedLanguages = ['en', 'id'] as const
export type SupportedLanguage = (typeof supportedLanguages)[number]

const LANGUAGE_STORAGE_KEY = 'maxima-language'

const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
const initialLanguage: SupportedLanguage = storedLanguage === 'id' ? 'id' : 'en'

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    id: { translation: id },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  supportedLngs: supportedLanguages,
  interpolation: {
    escapeValue: false,
  },
})

const applyLanguage = (language: string) => {
  const resolvedLanguage: SupportedLanguage = language === 'id' ? 'id' : 'en'
  document.documentElement.lang = resolvedLanguage
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, resolvedLanguage)
}

applyLanguage(initialLanguage)
i18n.on('languageChanged', applyLanguage)

export default i18n
