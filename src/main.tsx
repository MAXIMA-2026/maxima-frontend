import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { GoogleOAuthProvider } from "@react-oauth/google";
// Import the generated route tree
import { routeTree } from './routeTree.gen'

import "./index.css"

// Create a new router instance
const router = createRouter({ routeTree })
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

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
        <RouterProvider router={router} />
      </GoogleOAuthProvider>
    </StrictMode>,
  )
}