import { Link, createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { FlowBackButton } from '@/components/flow-back-button'
import { assetUrl } from '@/lib/assets'

const maximaCoinLogo = assetUrl('maxima-coin-logo.svg')
const externalRoleCard = assetUrl('eksternal.png')
const mahasiswaRoleCard = assetUrl('mahasiswa.png')
const backgroundMap = assetUrl('website-login-bg.webp')

export const Route = createFileRoute('/pick-roles')({
  component: PickRolesPage,
})

function PickRolesPage() {
  const { t } = useTranslation()

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#1b0a05] px-4 py-8 text-white sm:px-8 sm:py-12">
      <img src={backgroundMap} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
      <FlowBackButton to="/onboarding" />

      <section className="relative w-full max-w-5xl">
        <div className="relative mx-auto w-full max-w-3xl text-center sm:pl-28 sm:text-left">
          <img src={maximaCoinLogo} alt="MAXIMA 2026" className="relative z-10 mx-auto md:pr-16 md:pb-16 mb-4 size-44 sm:size-64 shrink-0 object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.5)] sm:absolute sm:-left-2 sm:top-1/2 sm:mb-0 sm:-translate-y-1/2" />
          <div className="rounded-3xl w-fit bg-[#2e2e2e]/90 px-6 py-5 md:pl-20 shadow-[0_16px_28px_rgba(0,0,0,0.4)] backdrop-blur-sm sm:px-8 sm:py-6">
            <h1 className="md:whitespace-nowrap font-['Libre_Baskerville',Georgia,serif] text-[clamp(2.35rem,6vw,4rem)] font-bold leading-[0.96]">{t('roles.title')}</h1>
          </div>
          <p className="mt-3 md:pl-20 font-['Libre_Baskerville',Georgia,serif] text-base text-[#fff09a] sm:text-lg [text-shadow:0_0_6px_#FFD54A,0_0_12px_#FFC107,0_0_24px_#FF9800]">{t('roles.description')}</p>
        </div>

        <div className="mx-auto mt-10 flex w-full max-w-2xl flex-col items-center justify-center gap-5 sm:mt-12 sm:flex-row sm:items-start sm:gap-8">
          <RoleCard to="/register/external" image={externalRoleCard} label={t('roles.externalLabel')} />
          <RoleCard to="/mahasiswa" image={mahasiswaRoleCard} label={t('roles.mahasiswaLabel')} />
        </div>
      </section>
    </main>
  )
}

function RoleCard({ image, label, to }: { image: string; label: string; to: '/register/external' | '/mahasiswa' }) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="group block w-[min(72vw,17rem)] rounded-[1.7rem] transition-transform duration-150 ease-out hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70 active:translate-y-1 sm:w-64"
    >
      <img src={image} alt="" className="h-auto w-full drop-shadow-[0_14px_14px_rgba(0,0,0,0.5)] transition-transform duration-150 ease-out group-hover:scale-[1.02] group-active:scale-[0.98]" />
    </Link>
  )
}
