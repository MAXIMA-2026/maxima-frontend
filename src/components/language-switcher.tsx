import { Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { SupportedLanguage } from '@/i18n'

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation()
  const activeLanguage: SupportedLanguage = i18n.resolvedLanguage === 'id' ? 'id' : 'en'

  const changeLanguage = (language: SupportedLanguage) => {
    if (language !== activeLanguage) void i18n.changeLanguage(language)
  }

  return (
    <div
      className="fixed right-3 top-3 z-70 flex items-center gap-1 rounded-full border border-white/25 bg-[#281349]/85 p-1 text-white shadow-lg backdrop-blur-md sm:right-4 sm:top-4"
      role="group"
      aria-label={t('common.language')}
    >
      <Languages className="ml-1.5 size-4 text-[#fff09a]" aria-hidden="true" />
      {(['en', 'id'] as const).map((language) => (
        <button
          key={language}
          type="button"
          onClick={() => changeLanguage(language)}
          aria-pressed={activeLanguage === language}
          title={language === 'en' ? t('common.english') : t('common.indonesian')}
          className={`min-h-8 rounded-full px-2.5 text-xs font-bold transition-[background-color,color,transform] duration-150 active:scale-[0.96] ${
            activeLanguage === language
              ? 'bg-[#fff09a] text-[#281349]'
              : 'text-white/75 hover:bg-white/10 hover:text-white'
          }`}
        >
          {language.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
