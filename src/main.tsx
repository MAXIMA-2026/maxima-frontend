import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { createRouter } from '@tanstack/react-router'
import { GoogleOAuthProvider } from "@react-oauth/google";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './contexts/AuthContext'
import type { AuthContextType } from './contexts/AuthContext'
import InnerRouter from './components/inner-router'
import { FeatureFlagsProvider } from './feature-flags/feature-flags-provider'
import './i18n'
// Import the generated route tree
import { routeTree } from './routeTree.gen'

import "./index.css"

// Create a new router instance
export const router = createRouter({
  routeTree,
  context: { auth: undefined! as AuthContextType },
})
const queryClient = new QueryClient()
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

if (!googleClientId) {
  throw new Error('VITE_GOOGLE_CLIENT_ID is required.')
}

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Render the app
const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <GoogleOAuthProvider clientId={googleClientId}>
        <QueryClientProvider client={queryClient}>
          <FeatureFlagsProvider>
            <AuthProvider>
              <InnerRouter />
            </AuthProvider>
          </FeatureFlagsProvider>
        </QueryClientProvider>
      </GoogleOAuthProvider>
    </StrictMode>,
  )
}
