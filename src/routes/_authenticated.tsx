import { Navigate, Outlet, createFileRoute } from '@tanstack/react-router'
import { LoaderCircle } from 'lucide-react'
import { useAuth } from '@/auth/use-auth'

export const Route = createFileRoute('/_authenticated')({
  component: RouteComponent,
})

function RouteComponent() {
  const { isRestoring, user } = useAuth()

  if (isRestoring) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#101820] text-white">
        <LoaderCircle className="size-7 animate-spin" aria-label="Restoring session" />
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/register/external" replace />
  }

  return <Outlet />
}
