import { Link, Navigate, createFileRoute } from '@tanstack/react-router'
import {
  ArrowLeft,
  Check,
  Compass,
  Map,
  MapPin,
  Ticket,
} from 'lucide-react'
import maximaLogo from '@/assets/maximaLogo.png'
import insideBoat from '@/assets/insideBoatBg.png'
import { useAuth } from '@/contexts/AuthContext'

export const Route = createFileRoute('/_authenticated/challenge')({
  component: ChallengePage,
})

const questSteps = [
  'Visit each selected organization booth.',
  'Complete one activity at every booth to earn a sticker.',
  'Place each sticker in the matching category on your guide map.',
]

function ChallengePage() {
  const { user } = useAuth()
  if (!user) return null
  if (user.role !== 'mahasiswa') return <Navigate to="/main" replace />

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#071b29] font-['Poppins',sans-serif] text-white">
      <img
        src={insideBoat}
        alt=""
        className="absolute inset-0 size-full object-cover opacity-20"
      />
      <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(4,19,29,0.98)_5%,rgba(8,31,43,0.94)_58%,rgba(22,50,61,0.75)_100%)]" />
      <div className="absolute -right-40 top-16 size-[36rem] rounded-full bg-[#e8b947]/10 blur-3xl" />

      <header className="relative z-10 border-b border-white/10 bg-[#071b29]/55 backdrop-blur-xl">
        <div className="mx-auto flex min-h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link to="/main" className="inline-flex items-center gap-2 text-sm font-semibold text-white/65 transition-colors hover:text-white">
            <ArrowLeft className="size-4" />
            Back
          </Link>
          <div className="flex items-center gap-2">
            <img src={maximaLogo} alt="" className="h-10 w-auto" />
            <span className="text-xs font-black tracking-[0.2em]">SAIL</span>
          </div>
          <Link
            to="/my-ticket"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 text-xs font-bold transition-[background-color,transform] duration-150 hover:bg-white/10 active:scale-[0.97]"
          >
            <Ticket className="size-4" />
            <span className="hidden sm:inline">My ticket</span>
            <span className="sm:hidden">Ticket</span>
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-20 pt-12 sm:px-8 lg:px-12 lg:pt-16">
        <div className="grid items-start gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <div className="grid size-14 place-items-center rounded-2xl border border-[#f1c75b]/25 bg-[#f1c75b]/10 text-[#f1c75b]">
              <Compass className="size-7" />
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.28em] text-[#f1c75b]">Opening quest</p>
            <h1 className="mt-3 font-['Libre_Baskerville',serif] text-4xl font-bold leading-tight tracking-[-0.03em] sm:text-5xl">
              Collect your crew marks.
            </h1>
            <p className="mt-5 text-sm leading-7 text-white/60">
              Your journey with Captain Max is about to begin. Pick up your
              guide map at the registration desk before setting sail.
            </p>
            <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/55">
              <MapPin className="size-4 text-[#f1c75b]" />
              Start at the registration desk
            </div>
          </div>

          <article className="overflow-hidden rounded-[2rem] border border-white/60 bg-[#fffaf0] text-[#28150e] shadow-[0_30px_100px_rgba(0,0,0,0.32)]">
            <div className="border-b border-[#57301e]/10 bg-[#a72d16] px-6 py-7 text-white sm:px-9">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.24em] text-white/60">SAIL · 1st Quest</p>
                  <h2 className="mt-2 font-['Libre_Baskerville',serif] text-2xl font-bold sm:text-3xl">Welcome aboard, {user.name.split(' ')[0]}.</h2>
                </div>
                <Map className="hidden size-10 text-[#ffe69a] sm:block" />
              </div>
            </div>

            <div className="px-6 py-7 sm:px-9 sm:py-9">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#b9351c]">Your objective</p>
              <p className="mt-3 text-base font-bold leading-7 sm:text-lg">
                Explore the seas of expressions and discover what fits your interests.
              </p>
              <div className="mt-7 space-y-3">
                {questSteps.map((step, index) => (
                  <div key={step} className="flex gap-3 rounded-2xl border border-[#57301e]/10 bg-white p-4 shadow-sm">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#fff0cf] text-xs font-black text-[#a72d16]">
                      {index + 1}
                    </span>
                    <p className="pt-0.5 text-sm leading-6 text-[#57301e]/75">{step}</p>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex gap-3 rounded-2xl border border-emerald-700/15 bg-emerald-50 p-4 text-emerald-900">
                <Check className="mt-0.5 size-5 shrink-0" />
                <div>
                  <p className="text-sm font-bold">Complete every stamp category</p>
                  <p className="mt-1 text-xs leading-5 text-emerald-900/65">
                    Every category on your guide map must be complete to finish this quest.
                  </p>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>
  )
}
