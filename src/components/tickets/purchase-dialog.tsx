import { useCallback, useEffect, useRef, useState } from 'react'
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
  cancelTicketOrder,
  createTicketOrder,
  getTicketOrder,
  type TicketOrder,
} from '@/api/tickets'
import {
  Drawer,
  DrawerContent,
  DrawerHandle,
  DrawerTitle,
} from '@/components/ui/drawer'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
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
const MIDTRANS_EMBED_ID = 'ticket-midtrans-snap'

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
  const [embeddedOrder, setEmbeddedOrder] = useState<TicketOrder | null>(null)
  const [activeOrderId, setActiveOrderId] = useState<string | null>(
    resumableOrder?.id ?? null,
  )
  const onPaymentUpdateRef = useRef(onPaymentUpdate)
  const embeddedSnapOrderId = useRef<string | null>(null)
  const isSwitchingToEmbeddedSnap = useRef(false)
  const [drawerDirection, setDrawerDirection] = useState<'bottom' | 'right'>(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches
      ? 'right'
      : 'bottom',
  )

  useEffect(() => {
    onPaymentUpdateRef.current = onPaymentUpdate
  }, [onPaymentUpdate])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)')
    const updateDirection = () => setDrawerDirection(mediaQuery.matches ? 'right' : 'bottom')
    updateDirection()
    mediaQuery.addEventListener('change', updateDirection)
    return () => mediaQuery.removeEventListener('change', updateDirection)
  }, [])

  const snapOptionsFor = useCallback(
    (order: TicketOrder) => ({
      onSuccess: () => {
        setEmbeddedOrder(null)
        setPaymentState('success')
        onPaymentUpdate({ ...order, status: 'paid' })
        onOpenChange(true)
      },
      onPending: () => {
        setPaymentState('waiting')
        onPaymentUpdate(order)
        onOpenChange(true)
      },
      onError: () => {
        setEmbeddedOrder(null)
        setPaymentState('failed')
        setError('Payment could not be completed. You can safely try again.')
        onOpenChange(true)
      },
      onClose: () => {
        if (isSwitchingToEmbeddedSnap.current) return
        setEmbeddedOrder(null)
        setPaymentState('waiting')
        onOpenChange(true)
      },
    }),
    [onOpenChange, onPaymentUpdate],
  )

  useEffect(() => {
    if (
      drawerDirection !== 'bottom' ||
      !embeddedOrder ||
      embeddedSnapOrderId.current === embeddedOrder.id
    ) {
      return
    }

    const container = document.getElementById(MIDTRANS_EMBED_ID)
    if (!container) return

    let active = true
    embeddedSnapOrderId.current = embeddedOrder.id
    void loadMidtransSnap()
      .then((snap) => {
        if (active) {
          // Midtrans permits only one active Snap mode. A prior pop-up must be
          // hidden before this mobile checkout can be mounted as an embed.
          isSwitchingToEmbeddedSnap.current = true
          try {
            snap.hide()
          } finally {
            isSwitchingToEmbeddedSnap.current = false
          }
          snap.embed(embeddedOrder.snapToken!, {
            ...snapOptionsFor(embeddedOrder),
            embedId: MIDTRANS_EMBED_ID,
          })
        }
      })
      .catch((caughtError: unknown) => {
        if (!active) return
        setEmbeddedOrder(null)
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Could not open payment. Please try again.',
        )
        setPaymentState('failed')
      })

    return () => {
      active = false
    }
  }, [drawerDirection, embeddedOrder, snapOptionsFor])

  const showSnap = async (order: TicketOrder) => {
    if (!order.snapToken) {
      throw new Error('The payment token is unavailable. Please start a new order.')
    }

    const snap = await loadMidtransSnap()
    setActiveOrderId(order.id)
    onPaymentUpdate(order)
    setPaymentState('waiting')
    if (drawerDirection === 'bottom') {
      embeddedSnapOrderId.current = null
      setEmbeddedOrder(order)
      return
    }
    onOpenChange(false)
    snap.pay(order.snapToken, snapOptionsFor(order))
  }

  useEffect(() => {
    if (paymentState !== 'waiting' || !activeOrderId) return

    let cancelled = false

    const checkPaymentStatus = async () => {
      try {
        const order = await getTicketOrder(activeOrderId)
        if (cancelled) return

        onPaymentUpdateRef.current(order)
        if (order.status === 'paid') {
          setEmbeddedOrder(null)
          setError(null)
          setPaymentState('success')
          onOpenChange(true)
        }
      } catch {
        // Keep the payment screen usable if a temporary status check fails.
      }
    }

    const checkWhenVisible = () => {
      if (document.visibilityState === 'visible') {
        void checkPaymentStatus()
      }
    }

    // Midtrans updates the backend through its notification URL. Re-check once
    // when checkout closes or the user returns from their payment app.
    void checkPaymentStatus()
    window.addEventListener('focus', checkPaymentStatus)
    document.addEventListener('visibilitychange', checkWhenVisible)

    return () => {
      cancelled = true
      window.removeEventListener('focus', checkPaymentStatus)
      document.removeEventListener('visibilitychange', checkWhenVisible)
    }
  }, [activeOrderId, onOpenChange, paymentState])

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
      const order = await createTicketOrder(quantity, referralCode.trim() || undefined)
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

  const cancelCurrentOrder = async () => {
    if (!resumableOrder) return
    setError(null)
    setPaymentState('creating')
    try {
      const cancelledOrder = await cancelTicketOrder(resumableOrder.id)
      onPaymentUpdate(cancelledOrder)
      setPurchaseMode('new')
      setPaymentState('idle')
    } catch (caughtError) {
      handlePaymentError(caughtError)
    }
  }

  const showForm = paymentState === 'idle' || paymentState === 'creating'

  const closeDrawer = () => {
    if (paymentState === 'creating') return
    onOpenChange(false)
  }

  const closeEmbeddedSnap = async () => {
    setEmbeddedOrder(null)
    embeddedSnapOrderId.current = null
    setPaymentState('waiting')
    try {
      const snap = await loadMidtransSnap()
      snap.hide()
    } catch {
      // The payment remains pending even if Snap has already been dismissed.
    }
  }

  return (
    <>
      <Drawer
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) onOpenChange(true)
        else closeDrawer()
      }}
      direction={drawerDirection}
      dismissible={paymentState !== 'creating'}
      handleOnly
    >
        <DrawerContent
        className={`overflow-hidden border-[#d99a2b]/40 bg-[#fffaf0] shadow-[0_0_80px_rgba(0,0,0,0.52)] md:max-h-none ${
          paymentState === 'waiting'
            ? 'data-[vaul-drawer-direction=bottom]:h-[48svh]!'
            : ''
        }`}
      >
        <DrawerTitle className="sr-only">Purchase MAXIMA 2026 tickets</DrawerTitle>
        <DrawerHandle className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-[#57301e]/20 md:hidden" />
        <div className="h-2 bg-[linear-gradient(90deg,#f1c75b,#b9351c,#f1c75b)]" />
        <button
          type="button"
          onClick={closeDrawer}
          disabled={paymentState === 'creating'}
          className="absolute right-4 top-5 grid size-10 place-items-center rounded-full text-[#57301e]/60 transition-[background-color,color,transform] duration-150 hover:bg-[#57301e]/8 hover:text-[#57301e] active:scale-[0.96] disabled:opacity-40"
          aria-label="Close ticket purchase"
        >
          <X className="size-5" />
        </button>

        <div className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-y-contain">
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

            <PressableGradientButton
              type="button"
              onClick={() => void resumePayment()}
              disabled={paymentState === 'creating'}
              variant="secondary"
              size="sm"
              className="mt-6 min-h-12! gap-2 text-sm! disabled:pointer-events-none disabled:opacity-65"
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
            </PressableGradientButton>
            <PressableGradientButton
              type="button"
              onClick={() => {
                setPurchaseMode('confirmCancel')
                setPaymentState('idle')
              }}
              disabled={paymentState === 'creating'}
              variant="primary"
              size="sm"
              className="mt-3 h-11! text-sm! disabled:pointer-events-none disabled:opacity-40"
            >
              Start a new order
            </PressableGradientButton>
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
                When you continue with a new order, your current payment process for{' '}
                <strong>{resumableOrder.quantity} ticket{resumableOrder.quantity > 1 ? 's' : ''}</strong>{' '}
                will be cancelled through Midtrans first.
              </p>
              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
                <PressableGradientButton
                  type="button"
                  onClick={() => setPurchaseMode('choose')}
                  variant="secondary"
                  size="sm"
                  className="h-11! text-sm!"
                >
                  Continue payment
                </PressableGradientButton>
                <PressableGradientButton
                  type="button"
                  onClick={() => void cancelCurrentOrder()}
                  disabled={paymentState === 'creating'}
                  variant="primary"
                  size="sm"
                  className="h-11! text-sm! disabled:pointer-events-none disabled:opacity-50"
                >
                  {paymentState === 'creating' ? 'Cancelling payment…' : 'Cancel payment'}
                </PressableGradientButton>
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

            <div className="mt-6 hidden items-end justify-between border-t border-[#57301e]/10 pt-5 md:flex">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#57301e]/50">Total</p>
                <p className="mt-1 text-2xl font-bold text-[#28150e]">
                  {formatIdr(PRICE_IDR * quantity)}
                </p>
              </div>
              <PressableGradientButton
                type="button"
                onClick={startPayment}
                disabled={paymentState === 'creating'}
                variant="secondary"
                size="sm"
                className="w-auto min-h-12! gap-2 px-5! text-sm! disabled:pointer-events-none disabled:opacity-65"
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
              </PressableGradientButton>
            </div>
          </div>
          ) : (
          <div
            className={`grid place-items-center px-8 text-center ${
              paymentState === 'waiting' ? 'min-h-0 py-7' : 'min-h-97.5 py-12'
            }`}
          >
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
              <p className="mx-auto mt-3 max-w-sm text-md leading-6 text-[#57301e]/70">
                {paymentState === 'success'
                  ? 'Your payment was received. Your ticket is ready to view.'
                  : paymentState === 'waiting'
                    ? 'Complete the payment in the Midtrans window. You may close this dialog while your order status will keep updating.'
                    : error}
              </p>
              {paymentState !== 'waiting' && (
                <PressableGradientButton
                type="button"
                onClick={() => {
                  if (paymentState === 'failed') {
                    setPaymentState('idle')
                    setError(null)
                  } else {
                    closeDrawer()
                    onFinish?.()
                  }
                }}
                variant={paymentState === 'failed' ? 'primary' : 'secondary'}
                size="sm"
                className="mx-auto mt-7 h-11! w-auto! px-6! text-sm!"
              >
                {paymentState === 'failed' ? 'Try again' : 'View Ticket'}
                </PressableGradientButton>
              )}
            </div>
          </div>
          )}
        </div>

        {showForm && purchaseMode === 'new' && (
          <div className="shrink-0 border-t border-[#57301e]/10 bg-[#fffaf0]/96 px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#57301e]/50">Total</p>
                <p className="text-xl font-bold text-[#28150e]">{formatIdr(PRICE_IDR * quantity)}</p>
              </div>
              <PressableGradientButton
                type="button"
                onClick={startPayment}
                disabled={paymentState === 'creating'}
                variant="secondary"
                size="sm"
                className="h-11! flex-1 gap-2 px-4! text-sm! disabled:pointer-events-none disabled:opacity-65"
              >
                {paymentState === 'creating' ? <LoaderCircle className="size-4 animate-spin" /> : <>Continue <ArrowRight className="size-4" /></>}
              </PressableGradientButton>
            </div>
          </div>
        )}
        </DrawerContent>
      </Drawer>

      {drawerDirection === 'bottom' && embeddedOrder && (
        <div
          className="fixed inset-0 z-2147483647 flex items-center justify-center bg-black/70 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="Midtrans payment"
        >
          <div className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-96 overflow-y-auto rounded-xl bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => void closeEmbeddedSnap()}
              className="absolute right-2 top-2 z-10 grid size-9 place-items-center rounded-full bg-white/90 text-[#57301e] shadow-sm"
              aria-label="Close payment"
            >
              <X className="size-5" />
            </button>
            <div id={MIDTRANS_EMBED_ID} className="min-h-140 w-full" />
          </div>
        </div>
      )}
    </>
  )
}

export { PurchaseDialog }
