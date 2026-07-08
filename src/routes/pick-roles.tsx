import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/pick-roles')({
  component: PickRolesPage,
})

function PickRolesPage() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#63ceff] px-6 font-['Poppins',sans-serif] text-[#52271a]">
      <h1 className="text-center text-4xl font-bold tracking-normal">
        Pick Roles
      </h1>
    </main>
  )
}
