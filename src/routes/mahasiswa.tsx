import { Link, createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { FlowBackButton } from '@/components/flow-back-button'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import { assetUrl } from '@/lib/assets'
import { mahasiswaGatewaySeoLinks, mahasiswaGatewaySeoMeta } from '@/lib/seo'

const maximaCoinLogo = assetUrl('maxima-mahasiswa-coin.svg')
const backgroundMap = assetUrl('website-login-bg.webp')

export const Route = createFileRoute('/mahasiswa')({
  head: () => ({
    meta: mahasiswaGatewaySeoMeta,
    links: mahasiswaGatewaySeoLinks,
  }),
  component: MahasiswaGatewayPage,
})

function MahasiswaGatewayPage() {
  const { t } = useTranslation()

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#1b0a05] px-4 py-8 text-white sm:px-8 sm:py-12">
      <img src={backgroundMap} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
      <FlowBackButton to="/pick-roles" />

      <section className="relative w-full max-w-5xl">
        <div className="relative mx-auto w-full max-w-3xl text-center sm:pl-28 sm:text-left">
          <img src={maximaCoinLogo} alt="MAXIMA 2026" className="relative z-10 mx-auto md:pr-16 md:pt-8 mb-4 size-44 sm:size-64 shrink-0 object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.5)] sm:absolute sm:-left-2 sm:top-1/2 sm:mb-0 sm:-translate-y-1/2" />
          <p className="font-semibold font-['Libre_Baskerville',Georgia,serif] md:pl-20 md:whitespace-nowrap text-[#fff09a] [text-shadow:0_0_6px_#FFD54A,0_0_12px_#FFC107,0_0_24px_#FF9800]">{t('gateway.student')}</p>
          <div className="rounded-3xl w-fit bg-[#2e2e2e]/90 px-6 py-5 md:pl-20 shadow-[0_16px_28px_rgba(0,0,0,0.4)] backdrop-blur-sm sm:px-8 sm:py-6">
            <h1 className="mt-1 md:whitespace-nowrap font-['Libre_Baskerville',Georgia,serif] text-[clamp(2.35rem,6vw,4rem)] font-bold leading-[0.96]">{t('gateway.title')}</h1>
            <p className="mt-3 md:whitespace-nowrap font-['Libre_Baskerville',Georgia,serif] text-base sm:text-xl">{t('gateway.description')}</p>
          </div>
        </div>

        <div className="mx-auto mt-12 flex w-full max-w-2xl flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
          <PressableGradientButton asChild variant="primary" size="sm" className="sm:flex-[1.7]">
            <Link to="/register/mahasiswa">{t('gateway.signUp')}</Link>
          </PressableGradientButton>
          <PressableGradientButton asChild variant="secondary" size="sm" className="sm:flex-1">
            <Link to="/login/mahasiswa">{t('gateway.login')}</Link>
          </PressableGradientButton>
        </div>
      </section>
    </main>
  )
}
