import { Link, createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import { assetUrl } from '@/lib/assets'

const backgroundMap = assetUrl('website-login-bg.webp')

export const Route = createFileRoute('/registration-complete')({
  component: RegistrationCompletePage,
})

function RegistrationCompletePage() {
  const { t } = useTranslation()

  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-black px-5 py-10 text-white">
      <img src={backgroundMap} alt="" className="absolute inset-0 -z-20 size-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-black/40 backdrop-blur-sm" />

      <section className="w-full max-w-7xl text-center" aria-labelledby="registration-complete-title">
        <h1 id="registration-complete-title" className="font-['Libre_Baskerville',Georgia,serif] text-4xl font-bold uppercase tracking-wide text-[#FFF78B] drop-shadow-[0_0_8px_rgba(255,247,139,0.9)] sm:text-5xl md:text-6xl lg:text-7xl">
          {t('auth.registrationComplete.title')}
        </h1>
        <p className="mx-auto mt-3 max-w-xl font-['Libre_Baskerville',Georgia,serif] text-base leading-relaxed text-[#FFF5A0] drop-shadow-[0_0_6px_rgba(255,247,139,0.7)] sm:text-lg md:text-xl">
          {t('auth.registrationComplete.description')}
        </p>
      </section>

      <div className="mt-16 w-full max-w-xl px-2 sm:mt-20">
        <PressableGradientButton asChild variant="secondary" className="w-full">
          <Link to="/login/mahasiswa">{t('auth.registrationComplete.login')}</Link>
        </PressableGradientButton>
      </div>
    </main>
  )
}
