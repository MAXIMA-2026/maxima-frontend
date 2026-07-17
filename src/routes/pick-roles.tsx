import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, Users } from 'lucide-react'

export const Route = createFileRoute('/pick-roles')({
  component: PickRolesPage,
})

function PickRolesPage() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#63ceff] px-6 font-['Poppins',sans-serif] text-[#52271a]">
      <section className="w-full max-w-xl text-center">
        <Users className="mx-auto size-12" aria-hidden="true" />
        <h1 className="mt-5 text-4xl font-bold tracking-normal">Pick Roles</h1>
        <p className="mt-3 text-base font-medium text-[#52271a]/75">
          Choose how you will join MAXIMA 2026.
        </p>
        <Link
          to="/register/external"
          className="mt-9 flex min-h-14 w-full items-center justify-between rounded-lg bg-[#52271a] px-5 text-left font-semibold text-white shadow-[0_6px_0_#34170f] transition-transform duration-150 ease-out hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
        >
          <span>
            <span className="block text-lg">External participant</span>
            <span className="block text-sm font-normal text-white/70">
              Continue with your Google account
            </span>
          </span>
          <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
        </Link>
      </section>
    </main>
  )
}
