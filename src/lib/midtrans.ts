type SnapResult = Record<string, unknown>

interface SnapOptions {
  onSuccess: (result: SnapResult) => void
  onPending: (result: SnapResult) => void
  onError: (result: SnapResult) => void
  onClose: () => void
}

interface MidtransSnap {
  pay: (token: string, options: SnapOptions) => void
  embed: (token: string, options: SnapOptions & { embedId: string }) => void
  hide: () => void
}

declare global {
  interface Window {
    snap?: MidtransSnap
  }
}

let snapScriptPromise: Promise<MidtransSnap> | null = null

const loadMidtransSnap = (): Promise<MidtransSnap> => {
  if (window.snap) return Promise.resolve(window.snap)
  if (snapScriptPromise) return snapScriptPromise

  const clientKey = import.meta.env.VITE_MIDTRANS_CLIENT_KEY
  if (!clientKey) {
    return Promise.reject(new Error('VITE_MIDTRANS_CLIENT_KEY is required.'))
  }

  const isProduction = import.meta.env.VITE_MIDTRANS_IS_PRODUCTION === 'true'
  const scriptUrl = isProduction
    ? 'https://app.midtrans.com/snap/snap.js'
    : 'https://app.sandbox.midtrans.com/snap/snap.js'

  const promise = new Promise<MidtransSnap>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${scriptUrl}"]`,
    )
    const script = existing ?? document.createElement('script')

    const onLoad = () => {
      if (window.snap) resolve(window.snap)
      else reject(new Error('Midtrans Snap did not initialize.'))
    }
    const onError = () => reject(new Error('Could not load Midtrans Snap.'))

    script.addEventListener('load', onLoad, { once: true })
    script.addEventListener('error', onError, { once: true })

    if (!existing) {
      script.src = scriptUrl
      script.dataset.clientKey = clientKey
      script.async = true
      document.head.appendChild(script)
    }
  }).catch((error: unknown) => {
    snapScriptPromise = null
    throw error
  })

  snapScriptPromise = promise
  return promise
}

export { loadMidtransSnap }
export type { SnapResult }
