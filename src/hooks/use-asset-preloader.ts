import { useEffect, useState } from 'react'

type AssetPreloaderResult = {
  loaded: number
  total: number
  progress: number
  isLoading: boolean
}

export function useAssetPreloader(
  assetUrls: readonly string[],
): AssetPreloaderResult {
  const [loaded, setLoaded] = useState(0)
  const [isLoading, setIsLoading] = useState(assetUrls.length > 0)

  useEffect(() => {
    let cancelled = false
    let loadedCount = 0
    let completionTimeout: number | undefined

    if (assetUrls.length === 0) return

    const finishAsset = () => {
      if (cancelled) return

      loadedCount += 1
      setLoaded(loadedCount)

      if (loadedCount === assetUrls.length) {
        completionTimeout = window.setTimeout(() => {
          if (!cancelled) setIsLoading(false)
        }, 300)
      }
    }

    const images = assetUrls.map((url) => {
      const image = new Image()

      image.onload = () => {
        if (typeof image.decode !== 'function') {
          finishAsset()
          return
        }

        image.decode().catch(() => undefined).then(finishAsset)
      }
      image.onerror = finishAsset
      image.src = url

      return image
    })

    return () => {
      cancelled = true

      if (completionTimeout !== undefined) {
        window.clearTimeout(completionTimeout)
      }

      images.forEach((image) => {
        image.onload = null
        image.onerror = null
      })
    }
  }, [assetUrls])

  const total = assetUrls.length
  const progress = total === 0 ? 100 : Math.round((loaded / total) * 100)

  return { loaded, total, progress, isLoading }
}
