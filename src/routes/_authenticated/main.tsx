import { useState } from 'react'
import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { listMyInternalTickets } from '@/api/tickets'
import { useAuth } from '@/contexts/AuthContext'
import backdrop from '@/assets/main-mahasiswa/backdrop.png'
import externalTicketPoster from '@/assets/main-mahasiswa/external-ticket-poster.png'
import islandHero from '@/assets/main-mahasiswa/island-hero.png'
import maximaMainLogo from '@/assets/main-mahasiswa/maxima-main-logo.png'
import { TicketPageFooterWithNavbar } from '@/components/tickets/ticket-page-shell'
import { useFeatureFlags } from '@/feature-flags/use-feature-flags'
import { assetUrl } from '@/lib/assets'
import { useTranslation } from 'react-i18next'

const compass = assetUrl('compassV2.png')
const boardMainState = assetUrl('boardMainStateV2.png')
const mainStateBackground = assetUrl('mainStateBg.png')
const leftArrow = assetUrl('state/leftArrow.svg')
const rightArrow = assetUrl('state/rightArrow.svg')

export const Route = createFileRoute('/_authenticated/main')({
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureSession()

    if (!user) {
      throw redirect({ to: '/pick-roles' })
    }

    if (user.role === 'external' && user.whatsapp === null) {
      throw redirect({ to: '/complete-profile' })
    }

    return { user }
  },

  loader: async ({ context }) => {
    if (context.user.role !== 'mahasiswa') {
      return { hasClaimedTicket: false }
    }

    // This lookup determines the primary CTA. Do not attach the router's
    // navigation cancellation signal: a cold-start navigation can be replaced
    // while auth is restoring, causing Axios to throw "canceled" into the
    // route error boundary.
    const tickets = await listMyInternalTickets()

    return {
      hasClaimedTicket: tickets.length > 0,
    }
  },

  gcTime: 0,
  component: MainPage,
})

function MainPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { isEnabled, isLoading: areFlagsLoading } = useFeatureFlags()
  const { hasClaimedTicket } = Route.useLoaderData()
  const [activeSlide, setActiveSlide] = useState(0)

  const stateEnabled = !areFlagsLoading && isEnabled('state')
  const ticketsEnabled = !areFlagsLoading && isEnabled('ticket_purchases')
  const isMahasiswa = user?.role === 'mahasiswa'
  const showStateOnly = isMahasiswa && !ticketsEnabled && stateEnabled
  const visibleSlide = showStateOnly ? 0 : activeSlide
  const goToSlide = (slide: number) => setActiveSlide((slide + 2) % 2)

  if (!user) return null

  const ticketLabel = isMahasiswa
    ? hasClaimedTicket
      ? t('main.viewTicket')
      : t('main.claimTicket')
    : t('main.grabTicket')

  const ticketDestination =
    isMahasiswa && hasClaimedTicket ? '/my-ticket' : '/ticket'

  return (
    <div className="overflow-x-hidden font-['Poppins',sans-serif] text-[#2b170c]">
      <main className="h-dvh sm:h-auto sm:min-h-svh">
        <section className="relative h-full overflow-hidden bg-[#a8d8f4] sm:min-h-svh">
          <img
            src={islandHero}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-in-out ${visibleSlide === 0 && !showStateOnly ? 'opacity-100' : 'opacity-0'}`}
          />
          {stateEnabled && <img
            src={mainStateBackground}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-in-out ${showStateOnly || visibleSlide === 1 ? 'opacity-100' : 'opacity-0'}`}
          />}

          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,17,22,0)_30%,rgba(8,17,22,0.28)_64%,rgba(8,17,22,0.72)_100%)]" />

          <div className="relative mx-auto flex h-full min-h-0 w-full max-w-360 flex-col px-2 pb-2 pt-10 sm:min-h-svh sm:px-10 sm:py-8 lg:px-[8%] lg:py-9">
            <img
              src={maximaMainLogo}
              alt="MAXIMA 2026"
              className="h-auto w-[min(62vw,25dvh,22rem)] self-center drop-shadow-[0_2px_10px_rgba(255,255,255,0.95)] lg:w-[min(62vw,22rem)] lg:self-start"
            />

            <div className="relative mx-auto flex w-full max-w-280 flex-1 items-center py-4 sm:py-10 lg:min-h-[clamp(28rem,35vw,33rem)] lg:flex-none lg:py-0">
              <div className="w-full overflow-visible lg:h-[clamp(28rem,35vw,33rem)]" aria-roledescription="carousel" aria-label="MAXIMA highlights">
                <div
                  className="flex w-full transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none lg:h-full"
                  style={{ transform: `translateX(-${visibleSlide * 100}%)` }}
                >
                  {!showStateOnly && <section className={`relative flex w-full shrink-0 flex-col justify-center gap-4 transition-opacity duration-300 sm:gap-7 lg:h-full ${visibleSlide === 0 ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden={visibleSlide !== 0}>
                    <div className="relative z-20 order-2 w-full px-2 py-3 text-center sm:px-5 sm:py-4 lg:absolute lg:left-0 lg:top-[40%] lg:w-[82%] lg:-translate-y-1/2 lg:text-left">
                      <img src={backdrop} alt="" className="absolute left-1/2 top-1/2 block h-[calc(100%+1.5rem)] w-[calc(100%+1rem)] -translate-x-1/2 -translate-y-1/2 object-fill drop-shadow-[0_7px_7px_rgba(82,44,10,0.35)] lg:h-[calc(100%+2rem)] lg:w-[calc(100%+2rem)]" />
                      <div className="relative mx-auto max-w-136 px-4 py-4 sm:px-7 sm:py-6 lg:mx-0 lg:w-[76%] lg:max-w-none lg:px-8 lg:py-8">
                        <h1 className="font-['Libre_Baskerville',serif] text-[clamp(2.7rem,10vw,3.3rem)] font-bold leading-[0.95] tracking-[-0.05em] text-white [text-shadow:3px_3px_0_#784514,-2px_-2px_0_#784514,2px_-2px_0_#784514,-2px_2px_0_#784514] sm:text-[clamp(2.4rem,5vw,4.5rem)]">{t('main.title')}</h1>
                        <p className="mt-3 max-w-140 text-[clamp(0.84rem,2vw,1rem)] font-bold leading-[1.15] text-[#4d2b10] sm:text-[clamp(0.96rem,2.4vw,1.45rem)]">{ticketsEnabled ? t('main.description') : t('main.finishedDescription')}</p>
                        {ticketsEnabled ? <Link to={ticketDestination} tabIndex={visibleSlide === 0 ? 0 : -1} className="mt-5 flex min-h-11 w-full items-center justify-center rounded-lg bg-[#b51d00] px-5 text-base font-bold text-white shadow-[0_6px_0_#7d270e] transition hover:bg-[#ca2808] active:translate-y-1 active:shadow-[0_3px_0_#7d270e] sm:min-h-13 sm:rounded-xl sm:text-[clamp(1.1rem,3.4vw,1.75rem)] sm:shadow-[0_8px_0_#7d270e]">{ticketLabel}</Link> : <button type="button" disabled className="mt-5 flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-lg bg-[#7d270e] px-5 text-base font-bold text-white/80 shadow-[0_6px_0_#4d1909] sm:min-h-13 sm:rounded-xl sm:text-[clamp(1.1rem,3.4vw,1.75rem)] sm:shadow-[0_8px_0_#4d1909]">{t('main.ticketsClosed')}</button>}
                      </div>
                    </div>
                    <img src={externalTicketPoster} alt={t('main.posterAlt')} className="relative z-10 order-1 mx-auto w-[min(94vw,33dvh)] drop-shadow-[0_8px_6px_rgba(43,23,12,0.45)] sm:z-20 sm:w-[min(58vw,400px)] lg:absolute lg:right-[1%] lg:top-[44%] lg:z-30 lg:w-[min(36vw,30rem)] lg:-translate-y-1/2" />
                  </section>}

                  {stateEnabled && <section className={`relative flex w-full shrink-0 flex-col justify-center gap-2 py-4 transition-opacity duration-300 sm:gap-4 sm:py-10 lg:h-full lg:gap-0 ${showStateOnly || visibleSlide === 1 ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden={!showStateOnly && visibleSlide !== 1}>
                    <div className="relative z-20 order-2 mx-auto h-60 w-full max-w-220 lg:absolute lg:left-1/2 lg:top-[43%] lg:h-auto lg:w-[76%] lg:aspect-1188/574 lg:-translate-x-1/2 lg:-translate-y-1/2">
                      <img src={boardMainState} alt="" aria-hidden="true" className="absolute inset-0 size-full object-fill drop-shadow-[0_8px_9px_rgba(38,20,7,0.48)] lg:object-contain" />
                      <div className="absolute inset-0 flex flex-col justify-center px-[12%] py-[8%] text-center lg:text-left">
                        <h1 className="font-['Libre_Baskerville',serif] text-[clamp(2.7rem,10vw,3.3rem)] font-bold leading-[0.95] tracking-[-0.05em] text-white [text-shadow:3px_3px_0_#784514,-2px_-2px_0_#784514,2px_-2px_0_#784514,-2px_2px_0_#784514] sm:text-[clamp(2.4rem,5vw,4.5rem)]">STATE</h1>
                        <p className="mx-auto mt-3 max-w-110 text-[clamp(.84rem,2vw,1.1rem)] font-bold leading-[1.2] text-[#fff3c8] [text-shadow:0_2px_2px_rgba(0,0,0,.75)] lg:mx-0">Explore your talents, savor the voyage, and find your passion in every moment.</p>
                        <Link to="/state" tabIndex={showStateOnly || visibleSlide === 1 ? 0 : -1} className="mx-auto mt-5 flex min-h-11 w-full max-w-110 items-center justify-center rounded-lg bg-[#b51d00] px-5 text-base font-bold text-white shadow-[0_6px_0_#641e0b] transition hover:bg-[#ca2808] active:translate-y-1 active:shadow-[0_3px_0_#641e0b] sm:min-h-13 sm:rounded-xl sm:text-lg lg:mx-0">Explore STATE</Link>
                      </div>
                    </div>
                    <img src={compass} alt="" aria-hidden="true" className="relative z-10 order-1 mx-auto w-[min(70vw,24dvh)] -rotate-12 drop-shadow-[0_7px_4px_rgba(34,14,5,.55)] sm:z-20 sm:w-[min(42vw,300px)] lg:absolute lg:right-[4%] lg:top-[44%] lg:z-30 lg:w-[min(22vw,15rem)] lg:-translate-y-1/2" />
                  </section>}
                </div>
              </div>

              {stateEnabled && !showStateOnly && visibleSlide === 1 && <button type="button" aria-label="Previous highlight" onClick={() => goToSlide(visibleSlide - 1)} className="absolute left-2 z-30 grid size-10 place-items-center transition hover:scale-110 sm:left-0 sm:size-12 sm:-translate-x-1/3"><img src={leftArrow} alt="" aria-hidden="true" className="carousel-arrow-left size-full object-contain drop-shadow-[0_3px_3px_rgba(25,10,4,0.7)]" /></button>}
              {stateEnabled && !showStateOnly && visibleSlide === 0 && <button type="button" aria-label="Next highlight" onClick={() => goToSlide(visibleSlide + 1)} className="absolute right-2 z-30 grid size-10 place-items-center transition hover:scale-110 sm:right-0 sm:size-12 sm:translate-x-1/3"><img src={rightArrow} alt="" aria-hidden="true" className="carousel-arrow-right size-full object-contain drop-shadow-[0_3px_3px_rgba(25,10,4,0.7)]" /></button>}
            </div>
          </div>
        </section>
      </main>
      <TicketPageFooterWithNavbar activeItem="Home" />
    </div>
  )
}
