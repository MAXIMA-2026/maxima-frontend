import { Link, Navigate, createFileRoute } from '@tanstack/react-router'
import nightTicketBg from '@/assets/nightTicketBg.png'
import { TicketPageFooterWithNavbar } from '@/components/tickets/ticket-page-shell'
import { useAuth } from '@/contexts/AuthContext'

export const Route = createFileRoute('/_authenticated/challenge')({
  component: ChallengePage,
})

function ChallengePage() {
  const { user } = useAuth()

  if (!user) return null
  if (user.role !== 'mahasiswa') return <Navigate to="/main" replace />

  return (
    <div className="font-['Poppins',sans-serif] text-white">
      <main className="relative min-h-svh overflow-hidden bg-[#0b1026]">
        <img
          src={nightTicketBg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover object-[42%_center] sm:object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(4,7,20,0.12),rgba(4,7,20,0.02)_55%,rgba(4,7,20,0.3))]"
        />

        <section className="relative z-10 flex min-h-svh w-full flex-col items-center justify-center text-center sm:translate-y-[3svh]">
          <div className="w-full bg-black/50 px-5 py-[clamp(1.25rem,4svh,2.5rem)] sm:px-8">
            <h1 className="font-['Libre_Baskerville',serif] text-[clamp(2.6rem,5vw,4rem)] font-bold leading-none tracking-[-0.045em] text-[#fffca0] [text-shadow:0_0_5px_#e8ef5e,0_0_14px_rgba(245,249,89,0.8),0_3px_3px_rgba(0,0,0,0.7)]">
              Coming Soon
            </h1>
            <p className="mt-3 font-['Libre_Baskerville',serif] text-[clamp(0.9rem,2.2vw,1.35rem)] font-bold text-[#fffda2] [text-shadow:0_2px_3px_rgba(0,0,0,0.85)]">
              Don&apos;t forget to claim your ticket!
            </p>
          </div>

          <Link
            to="/main"
            className="mt-[clamp(2.25rem,6svh,3.5rem)] flex min-h-14 w-[calc(100%-2.5rem)] max-w-xl items-center justify-center rounded-xl bg-[#b32305] px-6 text-[clamp(1.15rem,2.5vw,1.7rem)] font-bold text-white shadow-[0_9px_0_#622719,0_14px_24px_rgba(0,0,0,0.3)] transition-[background-color,transform,box-shadow] duration-150 ease-out hover:bg-[#c82b08] active:translate-y-1 active:scale-[0.98] active:shadow-[0_5px_0_#622719,0_9px_16px_rgba(0,0,0,0.28)]"
          >
            Go to home
          </Link>
        </section>
      </main>
      <div className="-mt-[18vw] sm:-mt-[10vw] md:mt-0">
        <TicketPageFooterWithNavbar activeItem="Challenge" />
      </div>
    </div>
  )
}
