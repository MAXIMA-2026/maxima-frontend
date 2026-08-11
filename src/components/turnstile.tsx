import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

interface TurnstileWidget {
    render: (container: HTMLElement, options: {
        sitekey: string
        callback: (token: string) => void
        'error-callback': (errorCode: string) => boolean
        'expired-callback': () => void
        'timeout-callback': () => void
        'refresh-expired': 'auto'
        'refresh-timeout': 'auto'
        theme: 'light' | 'dark' | 'auto'
        language: string
    }) => string
    remove: (widgetId: string) => void
    reset: (widgetId: string) => void
}

declare global {
    interface Window {
        turnstile?: TurnstileWidget
    }
}

const TURNSTILE_SCRIPT_URL =
    'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const TURNSTILE_TEST_SITE_KEY = '1x00000000000000000000AA'

let turnstileScriptPromise: Promise<TurnstileWidget> | null = null

function loadTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile)
    if (turnstileScriptPromise) return turnstileScriptPromise

    turnstileScriptPromise = new Promise<TurnstileWidget>((resolve, reject) => {
        const script = document.createElement('script')

        const handleLoad = () => {
            if (window.turnstile) resolve(window.turnstile)
            else {
                script.remove()
                reject(new Error('Cloudflare Turnstile did not initialize.'))
            }
        }
        const handleError = () => {
            script.remove()
            reject(new Error('Could not load Cloudflare Turnstile.'))
        }

        script.addEventListener('load', handleLoad, { once: true })
        script.addEventListener('error', handleError, { once: true })

        script.src = TURNSTILE_SCRIPT_URL
        script.async = true
        script.defer = true
        document.head.appendChild(script)
    }).catch((error: unknown) => {
        turnstileScriptPromise = null
        throw error
    })

    return turnstileScriptPromise
}

type TurnstileProps = {
    onSuccess: (token: string) => void
    resetKey?: number
}

function Turnstile({ onSuccess, resetKey = 0 }: TurnstileProps) {
    const { i18n, t } = useTranslation()
    const containerRef = useRef<HTMLDivElement>(null)
    const onSuccessRef = useRef(onSuccess)
    const widgetIdRef = useRef<string | null>(null)
    const previousResetKeyRef = useRef(resetKey)
    const [hasError, setHasError] = useState(false)

    useEffect(() => {
        onSuccessRef.current = onSuccess
    }, [onSuccess])

    useEffect(() => {
        let active = true
        let renderedWidgetId: string | null = null

        void loadTurnstile()
            .then((turnstile) => {
                if (!active || !containerRef.current) return

                setHasError(false)
                const clearToken = () => onSuccessRef.current('')
                renderedWidgetId = turnstile.render(containerRef.current, {
                    sitekey: import.meta.env.DEV
                        ? TURNSTILE_TEST_SITE_KEY
                        : import.meta.env.VITE_TURNSTILE_SITE_KEY,
                    callback: (token) => {
                        setHasError(false)
                        onSuccessRef.current(token)
                    },
                    'error-callback': () => {
                        clearToken()
                        setHasError(true)
                        return true
                    },
                    'expired-callback': () => {
                        clearToken()
                    },
                    'timeout-callback': () => {
                        clearToken()
                    },
                    'refresh-expired': 'auto',
                    'refresh-timeout': 'auto',
                    theme: 'light',
                    language: i18n.resolvedLanguage === 'id' ? 'id' : 'en',
                })
                widgetIdRef.current = renderedWidgetId
            })
            .catch(() => {
                if (!active) return
                onSuccessRef.current('')
                setHasError(true)
            })

        return () => {
            active = false
            widgetIdRef.current = null
            if (renderedWidgetId) window.turnstile?.remove(renderedWidgetId)
        }
    }, [i18n.resolvedLanguage])

    useEffect(() => {
        if (previousResetKeyRef.current === resetKey) return

        previousResetKeyRef.current = resetKey
        onSuccessRef.current('')
        if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current)
    }, [resetKey])

    const retry = () => {
        if (!window.turnstile || !widgetIdRef.current) return
        setHasError(false)
        onSuccessRef.current('')
        window.turnstile.reset(widgetIdRef.current)
    }

    return (
        <div className="flex flex-col items-center justify-center gap-2">
            <div ref={containerRef} />
            {hasError && (
                <div className="text-center text-sm text-red-700" role="alert">
                    <p>{t('turnstile.failed')}</p>
                    <button
                        type="button"
                        onClick={retry}
                        className="mt-1 font-semibold underline underline-offset-2"
                    >
                        {t('common.tryAgain')}
                    </button>
                </div>
            )}
        </div>
    )
}

export default Turnstile
