import { createContext } from 'react'
import type { ExternalUser } from '@/api/auth'

interface AuthContextValue {
  accessToken: string | null
  user: ExternalUser | null
  isRestoring: boolean
  signInWithGoogle: (credential: string) => Promise<ExternalUser>
  completeWhatsapp: (whatsapp: string) => Promise<ExternalUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export { AuthContext }
export type { AuthContextValue }
