import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { LoadingScreen } from '@/components/loading-screen'

type PageAssetLoaderProps = {
  children: ReactNode
}

export function PageAssetLoader({ children }: PageAssetLoaderProps) {
  const pageRef = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState(0)
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useLayoutEffect(() => {
    const page = pageRef.current

    if (!page) return

    const images = Array.from(
      page.querySelectorAll<HTMLImageElement>('img[data-page-loader-critical]'),
    )
    let cancelled = false
    let loadedCount = 0
    let completionTimeout: number | undefined

    setTotal(images.length)

    if (images.length === 0) {
      setIsLoading(false)
      return
    }

    const finishImage = () => {
      if (cancelled) return

      loadedCount += 1
      setLoaded(loadedCount)

      if (loadedCount === images.length) {
        completionTimeout = window.setTimeout(() => {
          if (!cancelled) setIsLoading(false)
        }, 300)
      }
    }

    const cleanups = images.map((image) => {
      let finished = false

      const finishOnce = () => {
        if (finished) return
        finished = true
        finishImage()
      }
      const handleLoad = () => {
        if (typeof image.decode !== 'function') {
          finishOnce()
          return
        }

        image.decode().catch(() => undefined).then(finishOnce)
      }

      if (image.complete) {
        handleLoad()
        return () => undefined
      }

      image.addEventListener('load', handleLoad, { once: true })
      image.addEventListener('error', finishOnce, { once: true })

      return () => {
        image.removeEventListener('load', handleLoad)
        image.removeEventListener('error', finishOnce)
      }
    })

    return () => {
      cancelled = true
      cleanups.forEach((cleanup) => cleanup())

      if (completionTimeout !== undefined) {
        window.clearTimeout(completionTimeout)
      }
    }
  }, [])

  const progress = total === 0 ? 0 : Math.round((loaded / total) * 100)

  return (
    <>
      <div
        ref={pageRef}
        aria-hidden={isLoading}
        inert={isLoading}
      >
        {children}
      </div>
      {isLoading && <LoadingScreen progress={progress} />}
    </>
  )
}
