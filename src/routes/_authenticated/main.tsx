import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { ArrowRight, CheckCircle2, Compass, LogOut, Ticket } from 'lucide-react'
import { listMyInternalTickets } from '@/api/tickets'
import { useAuth } from '@/auth/use-auth'
import { assetUrl } from '@/lib/assets'

const insideBoat = assetUrl('insideBoatBg.png')
const maximaLogo = assetUrl('maximaLogo.png')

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

  loader: async ({ context, abortController }) => {
    if (context.user.role !== 'mahasiswa') {
      return { hasClaimedTicket: false }
    }
    const tickets = await listMyInternalTickets(abortController.signal)
    return {
      hasClaimedTicket: tickets.length > 0,
    }
  },
  // Remove cached data after leaving this route so returning from the
  // ticket-claiming screen always gets the latest status.
  gcTime: 0,
  component: MainPage,
})

function MainPage() {
  const { logout, user } = useAuth()
  const { hasClaimedTicket } = Route.useLoaderData()

  if (!user) return null
  const isMahasiswa = user.role === 'mahasiswa'
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#071b29] font-['Poppins',sans-serif] text-white">
      <img
        src={insideBoat}
        alt=""
        className="absolute inset-0 size-full object-cover opacity-35"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,19,29,0.97)_0%,rgba(4,19,29,0.82)_48%,rgba(4,19,29,0.2)_100%)]" />
      <div className="absolute -right-20 top-1/2 size-124 -translate-y-1/2 rounded-full bg-[#e8b947]/20 blur-3xl" />

      <nav className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-3">
          <img src={maximaLogo} alt="Maxima" className="h-12 w-auto object-contain" />
          <div className="border-l border-white/20 pl-3">
            <p className="text-sm font-bold tracking-wide">SAIL</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/55">Maxima 2026</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white/70 backdrop-blur transition-[background-color,color,transform] duration-150 hover:bg-white/10 hover:text-white active:scale-[0.97]"
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </nav>

      <section className="relative z-10 mx-auto grid min-h-[calc(100vh-88px)] w-full max-w-7xl items-center gap-12 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-12">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#f1c75b]">
            {isMahasiswa ? 'Your journey starts here.' : 'Your night. Your story.'}
          </p>
          <h1 className="mt-5 font-['Libre_Baskerville',serif] text-5xl font-bold leading-[1.03] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
            The night you’ll remember.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/68 sm:text-lg">
            Sing louder, feel every beat, and {isMahasiswa ? 'begin your MAXIMA journey' : 'step into MAXIMA with a night'}
            {' '}built for the memories you’ll keep.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to={isMahasiswa && hasClaimedTicket ? '/my-ticket' : '/ticket'}
              className="inline-flex min-h-14 items-center gap-3 rounded-xl bg-[#a92f17] px-6 text-sm font-bold text-white shadow-[0_8px_0_#681707,0_18px_40px_rgba(0,0,0,0.28)] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#bc381e] active:translate-y-1 active:scale-[0.98] active:shadow-[0_4px_0_#681707]"
            >
              {hasClaimedTicket ? <CheckCircle2 className="size-5" /> : <Ticket className="size-5" />}
              {isMahasiswa
                ? hasClaimedTicket
                  ? 'View your ticket'
                  : 'Claim your ticket'
                : 'Grab your ticket'}
              <ArrowRight className="size-4" />
            </Link>
            {isMahasiswa && (
              <Link
                to="/challenge"
                className="inline-flex min-h-14 items-center gap-3 rounded-xl border border-white/18 bg-white/8 px-6 text-sm font-bold text-white shadow-[0_8px_0_rgba(0,0,0,0.28)] backdrop-blur transition-[background-color,transform,box-shadow] duration-150 hover:bg-white/13 active:translate-y-1 active:scale-[0.98] active:shadow-[0_4px_0_rgba(0,0,0,0.28)]"
              >
                <Compass className="size-5" />
                Go to challenge
                <ArrowRight className="size-4" />
              </Link>
            )}
          </div>
          <p className="mt-4 text-xs text-white/42">
            {isMahasiswa
              ? hasClaimedTicket
                ? 'Your one free student admission has been claimed.'
                : 'One free admission is reserved for every freshman student.'
              : 'Tickets are Rp60.000 each · Maximum 5 per order'}
          </p>
        </div>

        <div className="relative mx-auto hidden w-full max-w-md lg:block" aria-hidden="true">
          <div className="absolute inset-10 rotate-6 rounded-[2rem] border border-[#f1c75b]/35 bg-[#f1c75b]/10" />
          <div className="relative -rotate-3 overflow-hidden rounded-[2rem] border border-white/15 bg-white/8 p-5 shadow-2xl backdrop-blur-md">
            <div className="rounded-[1.35rem] bg-[#f8efe0] p-7 text-[#27150e]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black tracking-[0.22em] text-[#a92f17]">MAXIMA</span>
                <span className="rounded-full bg-[#a92f17] px-3 py-1 text-[10px] font-bold text-white">2026</span>
              </div>
              <p className="mt-16 font-['Libre_Baskerville',serif] text-4xl font-bold leading-tight">Admit one<br />to the voyage.</p>
              <div className="mt-16 border-t border-dashed border-[#27150e]/25 pt-5 text-xs font-semibold uppercase tracking-widest text-[#27150e]/55">
                {isMahasiswa ? 'Freshman admission pass' : 'External admission pass'}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
