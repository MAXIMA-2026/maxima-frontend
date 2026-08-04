import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import authenticated from '@/api/axios'
import { FeatureFlagsContext, type FeatureFlag, type FeatureFlagKey } from './feature-flags-context'

export function FeatureFlagsProvider({ children }: { children: ReactNode }) {
  const [flags, setFlags] = useState<FeatureFlag[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    authenticated
      .get<FeatureFlag[]>('/feature-flags')
      .then(({ data }) => setFlags(data))
      .catch(() => setFlags([]))
      .finally(() => setIsLoading(false))
  }, [])

  const isEnabled = useCallback(
    (key: FeatureFlagKey) => flags.find((flag) => flag.key === key)?.enabled ?? false,
    [flags],
  )

  const value = useMemo(() => ({ flags, isLoading, isEnabled }), [flags, isEnabled, isLoading])
  return <FeatureFlagsContext.Provider value={value}>{children}</FeatureFlagsContext.Provider>
}
