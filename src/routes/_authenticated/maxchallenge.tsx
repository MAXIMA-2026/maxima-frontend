import { Link, createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { FlowBackButton } from '@/components/flow-back-button'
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
      <main className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#2b1608] px-4 py-8 sm:px-8 sm:py-12">
        <img src={backgroundMap} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <FlowBackButton to="/pick-roles" />

        {/*
          Added min-w-[700px] (and sm:min-w-[800px] md:min-w-0).
          This prevents the scroll from shrinking too much on phones.
          It will intentionally overflow the screen, but flex-center will keep it perfectly in the middle.
        */}
        <section className="relative flex w-full min-w-[700px] max-w-4xl flex-col items-center justify-center aspect-[1440/792] sm:min-w-[800px] md:min-w-0">
          <img
            src={scroll}
            alt="scroll"
            width={1440}
            height={792}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 -z-10 h-full w-full select-none object-contain"
          />

          <div className="z-10 flex flex-col items-center justify-center px-[10%] text-center -translate-y-[2%] lg:-translate-y-4">
            <h1 className="font-['Cinzel',Georgia,serif] text-[clamp(1.6rem,4vw,3.2rem)] font-bold text-[#4A2E12] drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]">
              {t('maxChallenge.title', 'MAX Challenge')}
            </h1>

            {/* Added mx-auto and max-w-[75%] to squeeze the text horizontally! */}
            <p className="mx-auto max-w-[75%] mt-2 font-['Libre_Baskerville',Georgia,serif] text-[clamp(14px,2vw,22px)] font-semibold text-[#4A2E12]">
              {t('maxChallenge.description', 'Your journey with Captain Max is about to begin. Be sure to pick up your guide map at the registration desk first!')}
            </p>

            <div className="mx-auto mt-6 flex w-full max-w-md flex-col gap-4 sm:mt-10">
              <PressableGradientButton asChild variant="primary" size="sm">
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
