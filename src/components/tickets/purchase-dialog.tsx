import { useEffect, useState } from 'react'
import { AxiosError } from 'axios'
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Clock3,
  ExternalLink,
  LoaderCircle,
  Minus,
  Plus,
  Sparkles,
  X,
} from 'lucide-react'
import {
  cancelAndReplaceTicketOrder,
  createTicketOrder,
  type TicketOrder,
} from '@/api/tickets'
import { loadMidtransSnap } from '@/lib/midtrans'

type PaymentState = 'idle' | 'creating' | 'waiting' | 'success' | 'failed'

interface PurchaseDialogProps {
  open: boolean
  resumableOrder?: TicketOrder
  onOpenChange: (open: boolean) => void
  onPaymentUpdate: (order: TicketOrder) => void
  onFinish?: () => void
}

const PRICE_IDR = 60_000
const MAX_QUANTITY = 5

const formatIdr = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)

function PurchaseDialog({
  open,
  resumableOrder,
  onOpenChange,
  onPaymentUpdate,
  onFinish,
}: PurchaseDialogProps) {
  const [quantity, setQuantity] = useState(1)
  const [referralCode, setReferralCode] = useState(
    resumableOrder?.referralCode ?? '',
  )
  const [paymentState, setPaymentState] = useState<PaymentState>('idle')
  const [purchaseMode, setPurchaseMode] = useState<
    'choose' | 'confirmCancel' | 'new'
  >(() => (resumableOrder ? 'choose' : 'new'))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && paymentState !== 'creating') {
        onOpenChange(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [onOpenChange, open, paymentState])

  if (!open) return null

  const showSnap = async (order: TicketOrder) => {
    if (!order.snapToken) {
      throw new Error('The payment token is unavailable. Please start a new order.')
    }

    const snap = await loadMidtransSnap()
    onPaymentUpdate(order)
    setPaymentState('waiting')
    snap.pay(order.snapToken, {
      onSuccess: () => {
        setPaymentState('success')
        onPaymentUpdate({ ...order, status: 'paid' })
      },
      onPending: () => {
        setPaymentState('waiting')
        onPaymentUpdate(order)
      },
      onError: () => {
        setPaymentState('failed')
        setError('Payment could not be completed. You can safely try again.')
      },
      onClose: () => setPaymentState('waiting'),
    })
  }

  const handlePaymentError = (caughtError: unknown) => {
    const responseData =
      caughtError instanceof AxiosError
        ? (caughtError.response?.data as
            | { message?: string; order?: TicketOrder }
            | undefined)
        : undefined
    if (responseData?.order?.status === 'paid') {
      onPaymentUpdate(responseData.order)
      setPaymentState('success')
      setError(null)
      return
    }

    const responseMessage =
      responseData?.message ?? null
    setError(
      responseMessage ??
        (caughtError instanceof Error
          ? caughtError.message
          : 'Could not start payment. Please try again.'),
    )
    setPaymentState('failed')
  }

  const startPayment = async () => {
    setError(null)
    setPaymentState('creating')

    try {
      await loadMidtransSnap()
      const order = resumableOrder
        ? await cancelAndReplaceTicketOrder(
            resumableOrder.id,
            quantity,
            referralCode.trim() || undefined,
          )
        : await createTicketOrder(quantity, referralCode.trim() || undefined)
      await showSnap(order)
    } catch (caughtError) {
      handlePaymentError(caughtError)
    }
  }

  const resumePayment = async () => {
    if (!resumableOrder) return
    setError(null)
    setPaymentState('creating')
    try {
      await showSnap(resumableOrder)
    } catch (caughtError) {
      handlePaymentError(caughtError)
    }
  }

  const showForm = paymentState === 'idle' || paymentState === 'creating'

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#07151e]/75 px-4 py-6 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target && paymentState !== 'creating') {
          onOpenChange(false)
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="purchase-title"
        className="relative w-full max-w-lg overflow-hidden rounded-[1.75rem] border border-white/60 bg-[#fffaf0] shadow-[0_30px_100px_rgba(0,0,0,0.35)] transition-[opacity,transform] duration-200 ease-out motion-safe:starting:scale-[0.96] motion-safe:starting-style:opacity-0"
      >
        <div className="h-2 bg-[linear-gradient(90deg,#f1c75b,#b9351c,#f1c75b)]" />
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          disabled={paymentState === 'creating'}
          className="absolute right-4 top-5 grid size-10 place-items-center rounded-full text-[#57301e]/60 transition-[background-color,color,transform] duration-150 hover:bg-[#57301e]/8 hover:text-[#57301e] active:scale-[0.96] disabled:opacity-40"
          aria-label="Close ticket purchase"
        >
          <X className="size-5" />
        </button>

        {showForm && purchaseMode === 'choose' && resumableOrder ? (
          <div className="px-6 pb-7 pt-8 sm:px-9 sm:pb-9">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#b9351c]">
              Maxima 2026 admission
            </p>
            <h2
              id="purchase-title"
              className="mt-2 pr-10 font-['Libre_Baskerville',serif] text-3xl font-bold text-[#28150e]"
            >
              Continue your payment?
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#57301e]/70">
              You still have an unfinished Midtrans payment. Continue it to
              avoid creating a duplicate order.
            </p>

            <div className="mt-7 rounded-2xl border border-[#e7c56c]/50 bg-[#fff4cd] p-5 text-[#563915]">
              <div className="flex items-start gap-3">
                <Clock3 className="mt-0.5 size-5 shrink-0 text-[#b36a08]" />
                <div className="flex-1">
                  <p className="text-sm font-bold">Unfinished order</p>
                  <div className="mt-3 grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-[#563915]/55">Tickets</p>
                      <p className="mt-1 font-bold">{resumableOrder.quantity}</p>
                    </div>
                    <div>
                      <p className="text-[#563915]/55">Total</p>
                      <p className="mt-1 font-bold">
                        {formatIdr(resumableOrder.grossAmountIdr)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 border-t border-[#8d5d17]/15 pt-3 text-[11px] text-[#563915]/60">
                    Available until{' '}
                    {new Date(resumableOrder.expiresAt).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  {resumableOrder.referralCode && (
                    <p className="mt-2 text-[11px] text-[#563915]/60">
                      Referral code:{' '}
                      <strong>{resumableOrder.referralCode}</strong>
                    </p>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void resumePayment()}
              disabled={paymentState === 'creating'}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#a52b13] px-5 text-sm font-bold text-white shadow-[0_7px_0_#6f1a0a] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#b83217] active:translate-y-1 active:scale-[0.98] active:shadow-[0_3px_0_#6f1a0a] disabled:pointer-events-none disabled:opacity-65"
            >
              {paymentState === 'creating' ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" />
                  Reopening payment…
                </>
              ) : (
                <>
                  Continue payment
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setPurchaseMode('confirmCancel')
                setPaymentState('idle')
              }}
              disabled={paymentState === 'creating'}
              className="mt-3 min-h-11 w-full rounded-xl text-sm font-semibold text-[#57301e]/65 transition-[background-color,color,transform] duration-150 hover:bg-[#57301e]/6 hover:text-[#57301e] active:scale-[0.98] disabled:opacity-40"
            >
              Start a new order
            </button>
          </div>
        ) : showForm && purchaseMode === 'confirmCancel' && resumableOrder ? (
          <div className="grid min-h-97.5 place-items-center px-7 py-10 text-center sm:px-10">
            <div>
              <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#fff0cf] text-[#b36a08]">
                <CircleAlert className="size-7" />
              </div>
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-[#b9351c]">
                Cancel unfinished payment
              </p>
              <h2
                id="purchase-title"
                className="mt-2 font-['Libre_Baskerville',serif] text-2xl font-bold text-[#28150e]"
              >
                Are you sure you want to start over?
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#57301e]/70">
                When you continue with a new order, your current payment for{' '}
                <strong>{resumableOrder.quantity} ticket{resumableOrder.quantity > 1 ? 's' : ''}</strong>{' '}
                will be cancelled through Midtrans first.
              </p>
              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => setPurchaseMode('choose')}
                  className="min-h-11 rounded-xl border border-[#57301e]/15 px-5 text-sm font-semibold text-[#57301e] transition-[background-color,transform] duration-150 hover:bg-[#57301e]/5 active:scale-[0.98]"
                >
                  Keep current payment
                </button>
                <button
                  type="button"
                  onClick={() => setPurchaseMode('new')}
                  className="min-h-11 rounded-xl bg-[#a52b13] px-5 text-sm font-bold text-white transition-[background-color,transform] duration-150 hover:bg-[#b83217] active:scale-[0.98]"
                >
                  Yes, start a new order
                </button>
              </div>
            </div>
          </div>
        ) : showForm ? (
          <div className="px-6 pb-7 pt-8 sm:px-9 sm:pb-9">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#b9351c]">
              Maxima 2026 admission
            </p>
            <h2
              id="purchase-title"
              className="mt-2 pr-10 font-['Libre_Baskerville',serif] text-3xl font-bold text-[#28150e]"
            >
              Choose your tickets
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#57301e]/70">
              {resumableOrder
                ? 'Your previous payment will be cancelled with Midtrans before this new order is created.'
                : 'Each ticket is tied to your account and will appear in My Tickets after payment is confirmed.'}
            </p>

            <div className="mt-7 flex items-center justify-between rounded-2xl border border-[#57301e]/12 bg-white p-4 shadow-sm">
              <div>
                <p className="text-sm font-semibold text-[#28150e]">Quantity</p>
                <p className="mt-0.5 text-xs text-[#57301e]/55">Maximum 5 tickets</p>
              </div>
              <div className="flex items-center gap-1 rounded-xl bg-[#f5eee2] p-1">
                <button
                  type="button"
                  className="grid size-10 place-items-center rounded-lg text-[#57301e] transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.95] disabled:opacity-35"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  disabled={quantity === 1 || paymentState === 'creating'}
                  aria-label="Remove one ticket"
                >
                  <Minus className="size-4" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={MAX_QUANTITY}
                  value={quantity}
                  disabled={paymentState === 'creating'}
                  onChange={(event) => {
                    const next = Number(event.target.value)
                    if (Number.isInteger(next)) {
                      setQuantity(Math.min(MAX_QUANTITY, Math.max(1, next)))
                    }
                  }}
                  className="h-10 w-12 bg-transparent text-center text-lg font-bold text-[#28150e] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  aria-label="Number of tickets"
                />
                <button
                  type="button"
                  className="grid size-10 place-items-center rounded-lg text-[#57301e] transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.95] disabled:opacity-35"
                  onClick={() =>
                    setQuantity((current) => Math.min(MAX_QUANTITY, current + 1))
                  }
                  disabled={quantity === MAX_QUANTITY || paymentState === 'creating'}
                  aria-label="Add one ticket"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-[#57301e]/12 bg-white p-4 shadow-sm">
              <label
                htmlFor="ticket-referral-code"
                className="text-sm font-semibold text-[#28150e]"
              >
                Referral code <span className="font-normal text-[#57301e]/45">(optional)</span>
              </label>
              <p className="mt-0.5 text-xs text-[#57301e]/55">
                Enter the code shared by a Maxima committee member.
              </p>
              <input
                id="ticket-referral-code"
                type="text"
                value={referralCode}
                disabled={paymentState === 'creating'}
                onChange={(event) => setReferralCode(event.target.value)}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="e.g. abcxyz"
                className="mt-3 h-11 w-full rounded-xl border border-[#57301e]/15 bg-[#fffaf0] px-3 text-sm font-semibold text-[#28150e] outline-none transition-[border-color,box-shadow] duration-150 placeholder:font-normal placeholder:text-[#57301e]/35 focus:border-[#b9351c]/55 focus:shadow-[0_0_0_3px_rgba(185,53,28,0.10)] disabled:opacity-60"
              />
            </div>

            <div className="mt-4 rounded-2xl border border-[#e7c56c]/45 bg-[#fff4cd] p-4 text-[#563915]">
              <div className="flex gap-3">
                <Sparkles className="mt-0.5 size-5 shrink-0 text-[#b36a08]" />
                <div>
                  <p className="text-sm font-bold">Save up to Rp60.000 with Yup</p>
                  <p className="mt-1 text-xs leading-5 text-[#563915]/75">
                    Create a Yup account, use promo code{' '}
                    <strong>YUPMAXIMA</strong>, then choose QRIS in Midtrans and
                    pay from the Yup app.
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
                    See the Yup payment guide
                    <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-end justify-between border-t border-[#57301e]/10 pt-5">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#57301e]/50">Total</p>
                <p className="mt-1 text-2xl font-bold text-[#28150e]">
                  {formatIdr(PRICE_IDR * quantity)}
                </p>
              </div>
              <button
                type="button"
                onClick={startPayment}
                disabled={paymentState === 'creating'}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#a52b13] px-5 text-sm font-bold text-white shadow-[0_7px_0_#6f1a0a] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#b83217] active:translate-y-1 active:scale-[0.98] active:shadow-[0_3px_0_#6f1a0a] disabled:pointer-events-none disabled:opacity-65"
              >
                {paymentState === 'creating' ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Opening payment…
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight className="size-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid min-h-97.5 place-items-center px-8 py-12 text-center">
            <div>
              {paymentState === 'success' && (
                <CheckCircle2 className="mx-auto size-14 text-emerald-600" />
              )}
              {paymentState === 'waiting' && (
                <LoaderCircle className="mx-auto size-14 animate-spin text-[#b36a08]" />
              )}
              {paymentState === 'failed' && (
                <CircleAlert className="mx-auto size-14 text-red-600" />
              )}
              <h2 className="mt-5 font-['Libre_Baskerville',serif] text-2xl font-bold text-[#28150e]">
                {paymentState === 'success'
                  ? 'Payment successful'
                  : paymentState === 'waiting'
                    ? 'Waiting for payment'
                    : 'Payment unsuccessful'}
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#57301e]/70">
                {paymentState === 'success'
                  ? 'Your payment was received. Your tickets will appear as soon as confirmation finishes.'
                  : paymentState === 'waiting'
                    ? 'Complete the payment in the Midtrans window. You may close this dialog—your order status will keep updating.'
                    : error}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (paymentState === 'failed') {
                    setPaymentState('idle')
                    setError(null)
                  } else {
                    onOpenChange(false)
                    onFinish?.()
                  }
                }}
                className="mt-7 min-h-11 rounded-xl bg-[#28150e] px-6 text-sm font-bold text-white transition-[background-color,transform] duration-150 hover:bg-[#422116] active:scale-[0.97]"
              >
                {paymentState === 'failed' ? 'Try again' : 'Go to My Tickets'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export { PurchaseDialog }
