import { useRef } from 'react'
import {
  CheckCircle2,
  ExternalLink,
  Gift,
  LoaderCircle,
  Sparkles,
  X,
} from 'lucide-react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface ClaimDialogProps {
  open: boolean
  isClaiming: boolean
  error: string | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

function ClaimDialog({
  open,
  isClaiming,
  error,
  onOpenChange,
  onConfirm,
}: ClaimDialogProps) {
  const confirmButtonRef = useRef<HTMLButtonElement>(null)

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isClaiming) return
    onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          confirmButtonRef.current?.focus()
        }}
        onEscapeKeyDown={(event) => {
          if (isClaiming) event.preventDefault()
        }}
        onInteractOutside={(event) => {
          if (isClaiming) event.preventDefault()
        }}
        className="max-h-[calc(100vh-3rem)] max-w-lg gap-0 overflow-y-auto rounded-[1.75rem] border-white/60 bg-[#fffaf0] p-0 text-[#28150e] shadow-[0_30px_100px_rgba(0,0,0,0.38)] sm:max-w-lg"
      >
        <div className="h-2 bg-[linear-gradient(90deg,#f1c75b,#b9351c,#f1c75b)]" />
        <DialogClose asChild>
          <button
            type="button"
            disabled={isClaiming}
            className="absolute right-4 top-5 grid size-10 place-items-center rounded-full text-[#57301e]/60 transition-[background-color,color,transform] duration-150 hover:bg-[#57301e]/8 hover:text-[#57301e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a52b13] focus-visible:ring-offset-2 active:scale-[0.96] disabled:opacity-40"
            aria-label="Close ticket claim"
          >
            <X className="size-5" />
          </button>
        </DialogClose>

        <div className="px-6 pb-7 pt-8 sm:px-9 sm:pb-9">
          <div className="grid size-12 place-items-center rounded-2xl bg-[#a72d16]/10 text-[#a72d16]">
            <Gift className="size-6" />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.24em] text-[#b9351c]">
            Your freshman admission
          </p>
          <DialogHeader className="gap-0 text-left">
            <DialogTitle className="mt-2 pr-10 font-['Libre_Baskerville',serif] text-3xl font-bold leading-normal">
              Claim your free ticket?
            </DialogTitle>
            <DialogDescription className="mt-3 text-sm leading-6 text-[#57301e]/70">
              This ticket is registered to your student account. Each mahasiswa
              can claim one ticket, and it cannot be transferred to another account.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-6 flex gap-3 rounded-2xl border border-[#e7c56c]/45 bg-[#fff4cd] p-4 text-[#563915]">
            <Sparkles className="mt-0.5 size-5 shrink-0 text-[#b36a08]" />
            <div>
              <p className="text-sm font-bold">A little extra from Yup</p>
              <p className="mt-1 text-xs leading-5 text-[#563915]/75">
                Create a Yup account and use promo code{' '}
                <strong className="rounded bg-white/70 px-1.5 py-0.5 tracking-wide">
                  YUPMAXIMA
                </strong>
                .
              </p>
              <a
                href={
                  import.meta.env.VITE_YUP_TUTORIAL_URL ??
                  'https://h5.yupindonesia.com/help'
                }
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#8d3b10] underline decoration-[#8d3b10]/35 underline-offset-4 hover:text-[#6f2d0b]"
              >
                See the Yup tutorial
                <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-300/40 bg-red-50 p-3 text-xs leading-5 text-red-700"
            >
              {error}
            </p>
          )}

          <div className="mt-7 grid gap-3 sm:grid-cols-[1fr_1.5fr]">
            <DialogClose asChild>
              <button
                type="button"
                disabled={isClaiming}
                className="min-h-12 rounded-xl border border-[#57301e]/15 px-5 text-sm font-semibold text-[#57301e]/70 transition-[background-color,color,transform] duration-150 hover:bg-[#57301e]/6 hover:text-[#57301e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a52b13] focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-40"
              >
                Not now
              </button>
            </DialogClose>
            <button
              ref={confirmButtonRef}
              type="button"
              onClick={onConfirm}
              disabled={isClaiming}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#a52b13] px-5 text-sm font-bold text-white shadow-[0_7px_0_#6f1a0a] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#b83217] active:translate-y-1 active:scale-[0.98] active:shadow-[0_3px_0_#6f1a0a] disabled:pointer-events-none disabled:opacity-65"
            >
              {isClaiming ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" />
                  Claiming your ticket…
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-4" />
                  Confirm claim
                </>
              )}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { ClaimDialog }
