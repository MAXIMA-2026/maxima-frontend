import { useEffect, useRef } from "react";

declare global {
    interface Window {
        turnstile: any;
    }
}

function Turnstile({ onSuccess }: { onSuccess: (token: string) => void }) {
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!window.turnstile || !containerRef.current)
            return;

        window.turnstile.render(containerRef.current, {
            sitekey: import.meta.env.VITE_TURNSTILE_SITE_KEY,
            callback: onSuccess,
            theme: "light",
        })
    }, [])

    return <div className="flex justify-center items-center" ref={containerRef}></div>
}

export default Turnstile