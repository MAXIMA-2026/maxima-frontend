import { Link, createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { AuthenticatedNavbar } from '@/components/tickets/ticket-page-shell'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import { assetUrl } from '@/lib/assets'

const scroll = assetUrl('scroll.svg')
const backgroundMap = assetUrl('website-login-bg.webp')

export const Route = createFileRoute('/_authenticated/maxchallenge')({
  component: MaxChallengePage,
})

function MaxChallengePage() {
  const { t } = useTranslation()

  return (
    <div className="font-['Poppins',sans-serif] text-white">
      <main className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#2b1608] px-3 py-12 sm:px-8 sm:py-12">
        <img src={backgroundMap} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <section className="relative flex w-[145%] max-w-4xl flex-col items-center justify-center aspect-4/3 sm:w-full sm:aspect-1440/792">
          <img
            src={scroll}
            alt="scroll"
            width={1440}
            height={792}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 -z-10 h-full w-full select-none object-fill sm:object-contain"
          />

          <div className="z-10 flex w-[50%] flex-col items-center justify-center text-center -translate-y-[2%] sm:w-auto sm:px-[11%] lg:-translate-y-4">
            <h1 className="font-['Cinzel',Georgia,serif] text-[clamp(1.35rem,4vw,3.2rem)] font-bold text-[#4A2E12] drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]">
              {t('maxChallenge.title', 'MAX Challenge')}
            </h1>

            <p className="mx-auto mt-1 max-w-lg font-['Libre_Baskerville',Georgia,serif] text-[clamp(0.85rem,2vw,1.375rem)] font-semibold leading-snug text-[#4A2E12] sm:mt-2">
              {t('maxChallenge.description', 'Your journey with Captain Max is about to begin. Be sure to pick up your guide map at the registration desk first!')}
            </p>

            <div className="mx-auto mt-4 flex w-full max-w-md flex-col gap-2 sm:mt-10">
              <PressableGradientButton asChild variant="primary" size="sm" className="min-h-11! px-3! text-base! sm:min-h-12! sm:px-4!">
                <Link to="/maxchallenge/sail">{t('maxChallenge.questSail', '1st Quest: SAIL')}</Link>
              </PressableGradientButton>
            </div>
          </div>
        </section>
      </main>
      <AuthenticatedNavbar activeItem="Challenge" />
    </div>
  )
}
