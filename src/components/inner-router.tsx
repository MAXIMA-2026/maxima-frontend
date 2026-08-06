import { RouterProvider } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { router } from '@/main'

function InnerRouter() {
  const auth = useAuth()
  useEffect(() => {
    void router.invalidate()
  }, [auth.isAuthenticated, auth.isInitialized])
  return <RouterProvider router={router} context={{ auth }} />
}

export default InnerRouter
