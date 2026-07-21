import { Navigate, createFileRoute } from '@tanstack/react-router'
import { useAuth } from '@/auth/use-auth'

export const Route = createFileRoute('/_authenticated/main')({
  component: RouteComponent,
})

function RouteComponent() {
  const { user } = useAuth()

  if (!user) return null
  if (user.role === 'external' && user.whatsapp === null) {
    return <Navigate to="/complete-profile" replace />
  }

  return <div>Hello "/main"!</div>
}
