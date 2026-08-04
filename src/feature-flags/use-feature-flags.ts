import { useContext } from 'react'
import { FeatureFlagsContext, type FeatureFlagsContextValue } from './feature-flags-context'

export function useFeatureFlags(): FeatureFlagsContextValue {
  const context = useContext(FeatureFlagsContext)
  if (!context) throw new Error('useFeatureFlags must be used within FeatureFlagsProvider')
  return context
}
