import { createContext } from 'react'
import type { AuthenticatedUser, ExternalUser } from '@/api/auth'

interface AuthContextValue {
  accessToken: string | null
  user: AuthenticatedUser | null
  isRestoring: boolean
  ensureSession: () => Promise<AuthenticatedUser | null>
  signInWithGoogle: (credential: string, turnstileToken: string) => Promise<ExternalUser>
  signInWithPassword: (email: string, password: string, turnstileToken: string) => Promise<AuthenticatedUser>
  completeWhatsapp: (whatsapp: string) => Promise<ExternalUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export { AuthContext }
export type { AuthContextValue }
