import { Link, createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { FlowBackButton } from '@/components/flow-back-button'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import { assetUrl } from '@/lib/assets'

const maximaCoinLogo = assetUrl('maxima-coin-logo.svg')
const backgroundMap = assetUrl('website-login-bg.webp')

export const Route = createFileRoute('/onboarding')({
  component: OnboardingPage,
})

function OnboardingPage() {
  const { t } = useTranslation()

  return (
    <main className="relative isolate min-h-screen w-full overflow-hidden bg-black text-white">
      <img
        src={backgroundMap}
        alt=""
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
      />
      <FlowBackButton to="/" />

      <section className="mx-auto flex min-h-screen w-full max-w-300 flex-col justify-center px-4 py-10 min-[390px]:px-5 sm:px-8 md:py-14 lg:px-10">
        <div className="relative mx-auto flex w-full max-w-260 flex-col items-center">
          <div className="relative flex w-full flex-col items-center justify-center lg:h-71 lg:-translate-x-8 lg:flex-row lg:justify-start xl:-translate-x-12">
            <div className="z-20 -mb-8 size-[clamp(9rem,38vw,13rem)] shrink-0 rounded-full drop-shadow-[0_12px_22px_rgba(0,0,0,0.45)] sm:size-[clamp(13rem,28vw,15rem)] md:size-[clamp(15rem,26vw,17rem)] lg:-ml-2 lg:-mr-16 lg:mb-0 lg:size-[clamp(17rem,19.7vw,17.75rem)]">
              <img
                src={maximaCoinLogo}
                alt="MAXIMA 2026"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex min-h-36 w-full flex-col justify-center rounded-3xl bg-[#2e2e2e]/75 px-4 py-6 text-center shadow-[0_18px_50px_rgba(0,0,0,0.28)] backdrop-blur-md min-[390px]:px-5 md:min-h-56 md:px-8 lg:h-full lg:min-h-0 lg:pl-20 lg:pr-8 lg:text-center">
              <h1 className="max-w-full whitespace-nowrap font-['Libre_Baskerville',Georgia,serif] text-[clamp(1.85rem,8.6vw,4.25rem)] font-bold leading-[0.9] tracking-normal sm:text-[clamp(3rem,7.6vw,4.9rem)] lg:text-[clamp(3.8rem,5.4vw,5.4rem)]">
                {t('onboarding.title')}
              </h1>
              <p className="mt-4 font-['Libre_Baskerville',Georgia,serif] text-[clamp(1.05rem,4vw,2rem)] font-semibold leading-loose sm:text-[clamp(1.25rem,2.8vw,2rem)]">
                {t('onboarding.description')}
              </p>
            </div>
          </div>

          <div className="mt-10 w-full max-w-161 px-0 md:max-w-190 lg:max-w-161">
            <PressableGradientButton asChild>
              <Link to="/pick-roles">{t('onboarding.start')}</Link>
            </PressableGradientButton>
          </div>
        </div>
      </section>
    </main>
  )
}
