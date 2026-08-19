import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { listMyInternalTickets } from '@/api/tickets'
import { useAuth } from '@/contexts/AuthContext'
import backdrop from '@/assets/main-mahasiswa/backdrop.png'
import externalTicketPoster from '@/assets/main-mahasiswa/external-ticket-poster.png'
import islandHero from '@/assets/main-mahasiswa/island-hero.png'
import maximaMainLogo from '@/assets/main-mahasiswa/maxima-main-logo.png'
import { TicketPageFooterWithNavbar } from '@/components/tickets/ticket-page-shell'
import { useTranslation } from 'react-i18next'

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
  const { hasClaimedTicket } = Route.useLoaderData()

  if (!user) return null

  const isMahasiswa = user.role === 'mahasiswa'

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
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,17,22,0)_30%,rgba(8,17,22,0.28)_64%,rgba(8,17,22,0.72)_100%)]" />

          <div className="relative mx-auto flex h-full min-h-0 w-full max-w-360 flex-col px-2 pb-2 pt-10 sm:min-h-svh sm:px-10 sm:py-8 lg:px-[8%] lg:py-9">
            <img
              src={maximaMainLogo}
              alt="MAXIMA 2026"
              className="h-auto w-[min(62vw,25dvh,22rem)] self-center drop-shadow-[0_2px_10px_rgba(255,255,255,0.95)] lg:w-[min(62vw,22rem)] lg:self-start"
            />

            <div className="relative mx-auto flex w-full max-w-280 flex-1 flex-col justify-center gap-4 py-4 sm:gap-7 sm:py-10 lg:min-h-[clamp(28rem,35vw,33rem)] lg:flex-none lg:py-0">
              <div className="relative z-20 order-2 w-full px-2 py-3 text-center sm:px-5 sm:py-4 lg:absolute lg:left-0 lg:top-[40%] lg:w-[82%] lg:-translate-y-1/2 lg:text-left">
                <img
                  src={backdrop}
                  alt=""
                  className="absolute left-1/2 top-1/2 hidden h-[calc(100%+1.5rem)] w-[calc(100%+1rem)] -translate-x-1/2 -translate-y-1/2 object-fill drop-shadow-[0_7px_7px_rgba(82,44,10,0.35)] sm:block lg:h-[calc(100%+2rem)] lg:w-[calc(100%+2rem)]"
                />

                <div className="relative mx-auto max-w-136 px-4 py-4 sm:px-7 sm:py-6 lg:mx-0 lg:w-[76%] lg:max-w-none lg:px-8 lg:py-8">
                  <h1 className="font-['Libre_Baskerville',serif] text-[clamp(2.7rem,10vw,3.3rem)] font-bold leading-[0.95] tracking-[-0.05em] text-white [text-shadow:3px_3px_0_#784514,-2px_-2px_0_#784514,2px_-2px_0_#784514,-2px_2px_0_#784514] sm:text-[clamp(2.4rem,5vw,4.5rem)]">
                    {t('main.title')}
                  </h1>

                  <p className="mt-3 max-w-140 text-[clamp(0.84rem,2vw,1rem)] font-bold leading-[1.15] text-[#4d2b10] sm:text-[clamp(0.96rem,2.4vw,1.45rem)]">
                    {t('main.description')}
                  </p>

                  <Link
                    to={ticketDestination}
                    className="mt-5 flex min-h-11 w-full items-center justify-center rounded-lg bg-[#b51d00] px-5 text-base font-bold text-white shadow-[0_6px_0_#7d270e] transition hover:bg-[#ca2808] active:translate-y-1 active:shadow-[0_3px_0_#7d270e] sm:min-h-13 sm:rounded-xl sm:text-[clamp(1.1rem,3.4vw,1.75rem)] sm:shadow-[0_8px_0_#7d270e]"
                  >
                    {ticketLabel}
                  </Link>
                </div>
              </div>

              <img
                src={externalTicketPoster}
                alt={t('main.posterAlt')}
                className="relative z-10 order-1 mx-auto w-[min(94vw,33dvh)] drop-shadow-[0_8px_6px_rgba(43,23,12,0.45)] sm:z-20 sm:w-[min(58vw,400px)] lg:absolute lg:right-0 lg:top-[38%] lg:w-[min(33vw,430px)] lg:-translate-y-1/2"
              />
            </div>
          </div>
        </section>
      </main>
      <TicketPageFooterWithNavbar activeItem="Home" />
    </div>
  )
}
