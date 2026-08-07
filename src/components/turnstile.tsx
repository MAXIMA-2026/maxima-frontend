import { useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next'

interface TurnstileWidget {
    render: (container: HTMLElement, options: {
        sitekey: string
        callback: (token: string) => void
        theme: 'light' | 'dark' | 'auto'
        language: string
    }) => string
    remove: (widgetId: string) => void
}

declare global {
    interface Window {
        turnstile?: TurnstileWidget;
    }
}

function Turnstile({ onSuccess }: { onSuccess: (token: string) => void }) {
    const { i18n } = useTranslation()
    const containerRef = useRef<HTMLDivElement>(null)
    const onSuccessRef = useRef(onSuccess)

    useEffect(() => {
        onSuccessRef.current = onSuccess
    }, [onSuccess])

    useEffect(() => {
        if (!window.turnstile || !containerRef.current)
            return;

        const turnstile = window.turnstile
        const widgetId = turnstile.render(containerRef.current, {
            sitekey: import.meta.env.VITE_TURNSTILE_SITE_KEY,
            callback: (token) => onSuccessRef.current(token),
            theme: "light",
            language: i18n.resolvedLanguage === 'id' ? 'id' : 'en',
        })

        return () => turnstile.remove(widgetId)
    }, [i18n.resolvedLanguage])

    return <div className="flex justify-center items-center" ref={containerRef}></div>
}

export default Turnstile
