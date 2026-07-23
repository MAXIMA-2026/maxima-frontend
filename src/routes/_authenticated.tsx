import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureSession()
    if (!user) {
      throw redirect({ to: '/pick-roles' })
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  return <Outlet />
}
