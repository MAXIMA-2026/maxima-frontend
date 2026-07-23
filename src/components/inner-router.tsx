import { RouterProvider } from '@tanstack/react-router'
import { useAuth } from '@/auth/use-auth'
import { router } from '@/main'

function InnerRouter() {
  const auth = useAuth()
  return <RouterProvider router={router} context={{ auth }} />
}

export default InnerRouter
