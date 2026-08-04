import { createContext } from 'react'

export type FeatureFlagKey = 'ticket_purchases' | 'state'

export type FeatureFlag = {
  key: FeatureFlagKey
  label: string
  description: string
  enabled: boolean
  updatedAt: string
}

export type FeatureFlagsContextValue = {
  flags: FeatureFlag[]
  isLoading: boolean
  isEnabled: (key: FeatureFlagKey) => boolean
}

export const FeatureFlagsContext = createContext<FeatureFlagsContextValue | null>(null)
