type LoadingScreenProps = {
  progress: number
}

export function LoadingScreen({ progress }: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading page: ${progress}%`}
      className="fixed inset-0 z-999 flex min-h-dvh flex-col items-center justify-center bg-black/60 px-6 font-['Libre_Baskerville',Georgia,serif] text-white backdrop-brightness-50"
    >
      <p className="mb-4 text-xl font-bold tracking-wide">
        Preparing your journey...
      </p>

      <div className="h-2 w-full max-w-64 overflow-hidden rounded-full bg-white/20">
        <div
          className="h-full rounded-full bg-[#F4F67E] transition-[width] duration-200 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="mt-3 text-sm tabular-nums">{progress}%</p>
    </div>
  )
}
