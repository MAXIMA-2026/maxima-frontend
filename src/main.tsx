import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { createRouter } from '@tanstack/react-router'
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from './auth/auth-provider'
import type { AuthContextValue } from './auth/auth-context'
import InnerRouter from './components/inner-router'
import { FeatureFlagsProvider } from './feature-flags/feature-flags-provider'
// Import the generated route tree
import { routeTree } from './routeTree.gen'

import "./index.css"

// Create a new router instance
export const router = createRouter({
  routeTree,
  context: { auth: undefined! as AuthContextValue },
})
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
        <FeatureFlagsProvider>
          <AuthProvider>
            <InnerRouter />
          </AuthProvider>
        </FeatureFlagsProvider>
      </GoogleOAuthProvider>
    </StrictMode>,
  )
}
