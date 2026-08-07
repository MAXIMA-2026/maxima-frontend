import { useEffect, useState } from 'react'
import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

type ToastVariant = 'success' | 'error'

type Toast = {
  id: number
  title: string
  description?: string
  variant: ToastVariant
  position?: 'top-right' | 'center'
}

type ToastOptions = Omit<Toast, 'id'>

let nextToastId = 0
const listeners = new Set<(toast: Toast) => void>()

function toast(options: ToastOptions) {
  const notification = { ...options, id: nextToastId++ }
  listeners.forEach((listener) => listener(notification))
}

function Toaster() {
  const { t } = useTranslation()
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const addToast = (notification: Toast) => {
      setToasts((current) => [...current, notification])
      window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== notification.id))
      }, 5000)
    }

    listeners.add(addToast)
    return () => {
      listeners.delete(addToast)
    }
  }, [])

  const dismiss = (id: number) => setToasts((current) => current.filter((item) => item.id !== id))

  const renderToast = ({ description, id, title, variant }: Toast) => {
    const isError = variant === 'error'
    const Icon = isError ? CircleAlert : CheckCircle2

    return (
      <div
        key={id}
        role={isError ? 'alert' : 'status'}
        className={`pointer-events-auto flex w-full items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur ${
          isError
            ? 'border-red-200 bg-red-50 text-red-950'
            : 'border-emerald-200 bg-white text-neutral-950'
        }`}
      >
        <Icon className={`mt-0.5 size-5 shrink-0 ${isError ? 'text-red-600' : 'text-emerald-600'}`} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{title}</p>
          {description && <p className="mt-0.5 text-sm text-current/70">{description}</p>}
        </div>
        <button type="button" onClick={() => dismiss(id)} className="rounded p-1 text-current/55 transition-colors hover:text-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/30" aria-label={t('misc.dismissNotification')}>
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    )
  }

  const topRightToasts = toasts.filter(({ position }) => position !== 'center')
  const centeredToasts = toasts.filter(({ position }) => position === 'center')

  return (
    <>
      <div className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-end gap-3 sm:left-auto sm:w-full sm:max-w-sm" aria-live="polite">
        {topRightToasts.map(renderToast)}
      </div>
      <div className="pointer-events-none fixed inset-4 z-50 flex flex-col items-center justify-center gap-3" aria-live="polite">
        <div className="flex w-full max-w-sm flex-col gap-3">
          {centeredToasts.map(renderToast)}
        </div>
      </div>
    </>
  )
}

export { toast, Toaster }
