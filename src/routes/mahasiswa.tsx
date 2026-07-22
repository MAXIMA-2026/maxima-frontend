import { Link, createFileRoute } from '@tanstack/react-router'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import maximaCoinLogo from '../assets/maxima-coin-logo.svg'
import backgroundMap from '../assets/website-login-bg.webp'

export const Route = createFileRoute('/mahasiswa')({
  component: MahasiswaGatewayPage,
})

function MahasiswaGatewayPage() {
  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#1b0a05] px-4 py-8 text-white sm:px-8 sm:py-12">
      <img src={backgroundMap} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
      <div className="absolute inset-0 -z-10 bg-black/35" />

      <section className="relative w-full max-w-5xl">
        <div className="relative mx-auto w-full max-w-3xl text-center sm:pl-28 sm:text-left">
          <img src={maximaCoinLogo} alt="MAXIMA 2026" className="relative z-10 mx-auto md:pr-16 mb-4 size-44 sm:size-64 shrink-0 object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.5)] sm:absolute sm:-left-2 sm:top-1/2 sm:mb-0 sm:-translate-y-1/2" />
          <div className="rounded-3xl bg-[#2e2e2e]/90 px-6 py-5 md:pl-20 shadow-[0_16px_28px_rgba(0,0,0,0.4)] backdrop-blur-sm sm:px-8 sm:py-6 w-auto">
            <p className="font-semibold md:whitespace-nowrap text-[#fff09a]">Mahasiswa Baru 2026</p>
            <h1 className="mt-1 md:whitespace-nowrap font-['Libre_Baskerville',Georgia,serif] text-[clamp(2.35rem,6vw,4rem)] font-bold leading-[0.96]">Register, Rookie!</h1>
            <p className="mt-3 md:whitespace-nowrap font-['Libre_Baskerville',Georgia,serif] text-base sm:text-xl">Arrr, you may login if you already registered.</p>
          </div>
        </div>

        <div className="mx-auto mt-12 flex w-full max-w-2xl flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
          <PressableGradientButton asChild variant="primary" size="sm" className="sm:flex-[1.7]">
            <Link to="/register/mahasiswa">Sign up</Link>
          </PressableGradientButton>
          <PressableGradientButton asChild variant="secondary" size="sm" className="sm:flex-1">
            <Link to="/login/mahasiswa">Login</Link>
          </PressableGradientButton>
        </div>
      </section>
    </main>
  )
}
