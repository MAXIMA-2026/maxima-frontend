import * as React from 'react'
import {
  Outlet,
  createRootRouteWithContext,
  useRouterState,
} from '@tanstack/react-router'
import type { AuthContextType } from '@/contexts/AuthContext'
import { PageAssetLoader } from '@/components/page-asset-loader'
import { LanguageSwitcher } from '@/components/language-switcher'
import { Toaster } from '@/components/ui/toaster'

interface RouterContext {
  auth: AuthContextType
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
})

function RootComponent() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })

  return (
    <React.Fragment>
      <PageAssetLoader key={pathname}>
        <Outlet />
      </PageAssetLoader>
      <LanguageSwitcher />
      <Toaster />
    </React.Fragment>
  )
}
