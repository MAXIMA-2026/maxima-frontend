import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { AxiosError } from 'axios'
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  LoaderCircle,
  MapPin,
  Ticket as TicketIcon,
} from 'lucide-react'
import logoNightTicket from '@/assets/logoNightTicket.svg'
import posterMain from '@/assets/posterMain.svg'
import yupLogo from '@/assets/yupLogo.svg'
import {
  claimMyInternalTicket,
  listMyInternalTickets,
  listMyTickets,
  listTicketOrders,
  type ExternalTicket,
  type InternalTicket,
  type TicketOrder,
} from '@/api/tickets'
import { useAuth } from '@/contexts/AuthContext'
import type { MahasiswaUser } from '@/types/auth'
import { ClaimDialog } from '@/components/tickets/claim-dialog'
import { PurchaseDialog } from '@/components/tickets/purchase-dialog'
import { TicketPageShell } from '@/components/tickets/ticket-page-shell'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import { toast } from '@/components/ui/toaster'
import { useFeatureFlags } from '@/feature-flags/use-feature-flags'

export const Route = createFileRoute('/_authenticated/ticket')({
  component: TicketPage,
})

function TicketPage() {
  const { user } = useAuth()

  if (!user) return null
  if (user.role === 'mahasiswa') return <MahasiswaClaimPage />
  if (user.role === 'external') return <ExternalPurchasePage />
  return <Navigate to="/main" replace />
}

function MahasiswaClaimPage() {
  const [ticket, setTicket] = useState<InternalTicket>()
  const [isLoading, setIsLoading] = useState(true)
  const [isClaiming, setIsClaiming] = useState(false)
  const [claimOpen, setClaimOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const hasShownClaimedToast = useRef(false)

  useEffect(() => {
    let cancelled = false
    void listMyInternalTickets()
      .then((tickets) => {
        if (!cancelled) setTicket(tickets[0])
      })
      .catch(() => {
        if (!cancelled) setError('We could not check your ticket status. Please try again.')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (isLoading || !ticket || hasShownClaimedToast.current) return

    hasShownClaimedToast.current = true
    toast({
      variant: 'success',
      title: 'Ticket already claimed',
      description: 'Press View Ticket to show your claimed ticket.',
    })
  }, [isLoading, ticket])

  const claimTicket = async () => {
    setIsClaiming(true)
    setError(null)
    try {
      const claimedTicket = await claimMyInternalTicket()
      setTicket(claimedTicket)
      setClaimOpen(false)
    } catch (caughtError) {
      const message =
        caughtError instanceof AxiosError
          ? (caughtError.response?.data as { message?: string } | undefined)?.message
          : caughtError instanceof Error
            ? caughtError.message
            : null
      setError(message ?? 'Your ticket could not be claimed. Please try again.')
    } finally {
      setIsClaiming(false)
    }
  }

  return (
    <>
      <TicketPageShell>
        <main className="relative mx-auto flex w-full max-w-360 flex-1 flex-col px-5 pb-32 pt-7 sm:px-8 sm:pt-10 md:pb-[12vw] min-[880px]:min-h-[min(700px,62vw)] min-[880px]:justify-center min-[880px]:px-[6vw] min-[880px]:pb-[11vw] min-[880px]:pt-[3vw]">
          <section className="mx-auto grid w-full max-w-310 items-center gap-4 sm:gap-7 min-[880px]:grid-cols-[minmax(260px,0.88fr)_minmax(390px,1.12fr)] min-[880px]:gap-[3.5vw]">
            <div className="flex min-w-0 flex-col items-center">
              <img src={logoNightTicket} alt="MAXIMA 2026 — The Night Ticket" className="h-auto w-[min(56vw,230px)] object-contain sm:w-[min(48vw,280px)] min-[880px]:ml-[-2vw] min-[880px]:w-[min(23vw,330px)]" />
              <img src={posterMain} alt="Celyna Grace MAXIMA Sail wanted poster" className="mt-1 h-auto w-[min(60vw,245px)] object-contain drop-shadow-[0_18px_20px_rgba(0,0,0,0.32)] sm:w-[min(52vw,315px)] min-[880px]:mt-[-0.5vw] min-[880px]:translate-x-[2vw] min-[880px]:w-[min(31vw,445px)]" />
            </div>

            <div className="min-w-0 text-center [text-shadow:0_3px_16px_rgba(0,0,0,1)] min-[880px]:pt-[5vw] min-[880px]:text-left">
              <h1 className="font-['Libre_Baskerville',serif] text-[clamp(2.25rem,10vw,3.5rem)] font-bold leading-[0.98] tracking-[-0.045em] text-[#ffd34e] drop-shadow-[0_2px_5px_rgba(255,178,0,0.35)] min-[880px]:text-[clamp(3rem,4.6vw,4.5rem)]">The Night<br />You&apos;ll Remember</h1>
              <div className="mt-5 min-[880px]:mt-[1.2vw]">
                <p className="font-['Libre_Baskerville',serif] text-sm font-bold uppercase tracking-[0.08em] text-[#ffd34e] sm:text-base min-[880px]:text-[clamp(0.85rem,1.35vw,1.25rem)]">Guest Star</p>
                <h2 className="font-['Libre_Baskerville',serif] text-3xl font-bold uppercase leading-none text-white sm:text-4xl min-[880px]:text-[clamp(2rem,3vw,3rem)]">Celyna Grace</h2>
              </div>
              <dl className="mx-auto mt-4 grid w-fit gap-1.5 text-left text-[11px] font-semibold leading-tight text-white/90 sm:text-sm min-[880px]:mx-0 min-[880px]:mt-[1vw] min-[880px]:text-[clamp(0.72rem,1vw,0.95rem)]">
                <div className="flex items-start gap-2"><CalendarDays className="mt-px size-4 shrink-0" aria-hidden="true" /><div><dt className="sr-only">Date</dt><dd>Saturday, 22 August 2026</dd></div></div>
                <div className="flex items-start gap-2"><Clock3 className="mt-px size-4 shrink-0" aria-hidden="true" /><div><dt className="sr-only">Time</dt><dd>16:00 WIB</dd></div></div>
                <div className="flex max-w-110 items-start gap-2"><MapPin className="mt-px size-4 shrink-0" aria-hidden="true" /><div><dt className="sr-only">Location</dt><dd>Lapangan Parkir, Universitas Multimedia Nusantara</dd></div></div>
              </dl>
              <div className="mx-auto mt-5 flex w-fit items-center justify-center gap-4 text-left min-[880px]:mx-0 min-[880px]:mt-[1.4vw] min-[880px]:justify-start">
                <div className="shrink-0"><p className="font-['Libre_Baskerville',serif] text-xs font-bold uppercase text-[#ffd34e] sm:text-base min-[880px]:text-[clamp(0.8rem,1.2vw,1.1rem)]">Ticket price</p><p className="font-['Libre_Baskerville',serif] text-2xl font-bold leading-none text-[#fff07a] sm:text-3xl min-[880px]:text-[clamp(1.8rem,2.7vw,2.7rem)]">Free</p></div>
                <div className="h-14 border-l-2 border-dotted border-[#e9e4a2]/85" aria-hidden="true" />
                <div className="flex max-w-50 items-center gap-2"><p className="font-['Libre_Baskerville',serif] text-xs font-bold leading-tight text-white sm:text-base min-[880px]:text-[clamp(0.78rem,1.25vw,1.15rem)]">Exclusive admission<br />for UMN students</p></div>
              </div>

              <div className="mx-auto mt-6 grid w-full max-w-130 grid-cols-1 gap-3 sm:grid-cols-2 min-[880px]:mx-0 min-[880px]:mt-[1.5vw]">
                <PressableGradientButton
                  type="button"
                  onClick={() => setClaimOpen(true)}
                  disabled={isLoading || isClaiming || Boolean(ticket)}
                  variant="primary"
                  size="sm"
                  className="min-h-12! touch-manipulation gap-2 text-base! disabled:pointer-events-none disabled:opacity-55"
                >
                  {isLoading || isClaiming ? <LoaderCircle className="size-5 animate-spin" /> : <TicketIcon className="size-5" />}
                  {isLoading ? 'Checking Ticket…' : isClaiming ? 'Claiming Ticket…' : ticket ? 'Ticket Already Claimed' : 'Claim Ticket'}
                </PressableGradientButton>
                <PressableGradientButton asChild variant="secondary" size="sm" className="min-h-12! text-base!">
                  <Link to="/my-ticket">View Ticket <ArrowRight className="size-5" /></Link>
                </PressableGradientButton>
              </div>

              {ticket && <p className="mt-3 text-center text-[11px] text-white/65 min-[880px]:text-left">Your ticket is claimed. Press View Ticket to show its QR code.</p>}
              {error && !claimOpen && <p role="alert" className="mx-auto mt-5 max-w-lg rounded-xl border border-red-300/25 bg-red-950/75 p-3 text-xs leading-5 text-red-100 min-[880px]:mx-0">{error}</p>}
            </div>
          </section>
        </main>
      </TicketPageShell>

      <ClaimDialog open={claimOpen} isClaiming={isClaiming} error={claimOpen ? error : null} onOpenChange={(open) => {
        if (!isClaiming) {
          setClaimOpen(open)
          if (!open) setError(null)
        }
      }} onConfirm={() => void claimTicket()} />
    </>
  )
}

function ExternalPurchasePage() {
  const navigate = useNavigate()
  const { isEnabled, isLoading: areFlagsLoading } = useFeatureFlags()
  const purchasesEnabled = isEnabled('ticket_purchases')
  const [tickets, setTickets] = useState<ExternalTicket[]>([])
  const [orders, setOrders] = useState<TicketOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [purchaseSession, setPurchaseSession] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    try {
      const [nextTickets, nextOrders] = await Promise.all([listMyTickets(), listTicketOrders()])
      setTickets(nextTickets)
      setOrders(nextOrders)
      setError(null)
    } catch {
      setError('We could not load your ticket status. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const processingOrder = orders.some(
    (order) =>
      order.status === 'pending' ||
      order.status === 'awaiting_payment' ||
      (order.status === 'paid' &&
        tickets.filter((ticket) => ticket.ticketOrderId === order.id).length < order.quantity),
  )

  useEffect(() => {
    if (!processingOrder) return
    const interval = window.setInterval(() => void loadData(), 4000)
    return () => window.clearInterval(interval)
  }, [loadData, processingOrder])

  const resumableOrder = orders.find(
    (order) =>
      order.status === 'awaiting_payment' &&
      Boolean(order.snapToken) &&
      new Date(order.expiresAt).getTime() > Date.now(),
  )

  const openPurchaseDialog = () => {
    if (!purchasesEnabled || areFlagsLoading) return
    setPurchaseSession((current) => current + 1)
    setPurchaseOpen(true)
  }

  return (
    <TicketPageShell>
      <main className="relative mx-auto flex w-full max-w-360 flex-1 flex-col px-5 pb-32 pt-7 sm:px-8 sm:pt-10 md:pb-[12vw] min-[880px]:min-h-[min(700px,62vw)] min-[880px]:justify-center min-[880px]:px-[6vw] min-[880px]:pb-[11vw] min-[880px]:pt-[3vw]">
        <section className="mx-auto grid w-full max-w-310 items-center gap-4 sm:gap-7 min-[880px]:grid-cols-[minmax(260px,0.88fr)_minmax(390px,1.12fr)] min-[880px]:gap-[3.5vw]">
          <div className="flex min-w-0 flex-col items-center">
            <img
              src={logoNightTicket}
              alt="MAXIMA 2026 — The Night Ticket"
              className="h-auto w-[min(56vw,230px)] object-contain sm:w-[min(48vw,280px)] min-[880px]:ml-[-2vw] min-[880px]:w-[min(23vw,330px)]"
            />
            <img
              src={posterMain}
              alt="Celyna Grace MAXIMA Sail wanted poster"
              className="mt-1 h-auto w-[min(60vw,245px)] object-contain drop-shadow-[0_18px_20px_rgba(0,0,0,0.32)] sm:w-[min(52vw,315px)] min-[880px]:mt-[-0.5vw] min-[880px]:translate-x-[2vw] min-[880px]:w-[min(31vw,445px)]"
            />
          </div>

          <div className="min-w-0 text-center [text-shadow:0_3px_16px_rgba(0,0,0,1)] min-[880px]:pt-[5vw] min-[880px]:text-left">
            <h1 className="font-['Libre_Baskerville',serif] text-[clamp(2.25rem,10vw,3.5rem)] font-bold leading-[0.98] tracking-[-0.045em] text-[#ffd34e] drop-shadow-[0_2px_5px_rgba(255,178,0,0.35)] min-[880px]:text-[clamp(3rem,4.6vw,4.5rem)]">
              The Night<br />You&apos;ll Remember
            </h1>

            <div className="mt-5 min-[880px]:mt-[1.2vw]">
              <p className="font-['Libre_Baskerville',serif] text-sm font-bold uppercase tracking-[0.08em] text-[#ffd34e] sm:text-base min-[880px]:text-[clamp(0.85rem,1.35vw,1.25rem)]">
                Guest Star
              </p>
              <h2 className="font-['Libre_Baskerville',serif] text-3xl font-bold uppercase leading-none text-white sm:text-4xl min-[880px]:text-[clamp(2rem,3vw,3rem)]">
                Celyna Grace
              </h2>
            </div>

            <dl className="mx-auto mt-4 grid w-fit gap-1.5 text-left text-[11px] font-semibold leading-tight text-white/90 sm:text-sm min-[880px]:mx-0 min-[880px]:mt-[1vw] min-[880px]:text-[clamp(0.72rem,1vw,0.95rem)]">
              <div className="flex items-start gap-2">
                <CalendarDays className="mt-px size-4 shrink-0" aria-hidden="true" />
                <div><dt className="sr-only">Date</dt><dd>Saturday, 22 August 2026</dd></div>
              </div>
              <div className="flex items-start gap-2">
                <Clock3 className="mt-px size-4 shrink-0" aria-hidden="true" />
                <div><dt className="sr-only">Time</dt><dd>16:00 WIB</dd></div>
              </div>
              <div className="flex max-w-110 items-start gap-2">
                <MapPin className="mt-px size-4 shrink-0" aria-hidden="true" />
                <div><dt className="sr-only">Location</dt><dd>Lapangan Parkir, Universitas Multimedia Nusantara</dd></div>
              </div>
            </dl>

            <div className="mx-auto mt-5 flex w-fit items-center justify-center gap-4 text-left min-[880px]:mx-0 min-[880px]:mt-[1.4vw] min-[880px]:justify-start">
              <div className="shrink-0">
                <p className="font-['Libre_Baskerville',serif] text-xs font-bold uppercase text-[#ffd34e] sm:text-base min-[880px]:text-[clamp(0.8rem,1.2vw,1.1rem)]">Ticket price</p>
                <p className="font-['Libre_Baskerville',serif] text-2xl font-bold leading-none text-[#fff07a] sm:text-3xl min-[880px]:text-[clamp(1.8rem,2.7vw,2.7rem)]">Rp 60.000</p>
              </div>
              <div className="h-14 border-l-2 border-dotted border-[#e9e4a2]/85" aria-hidden="true" />
              <div className="flex items-center gap-3">
                <p className="font-['Libre_Baskerville',serif] text-xs font-bold leading-tight text-white sm:text-base min-[880px]:text-[clamp(0.78rem,1.25vw,1.15rem)]">
                  <span className="whitespace-nowrap">Get <span className="text-[#ffd34e]">50k voucher</span></span><br />
                  <span className="whitespace-nowrap">special for user of</span>
                </p>
                <img src={yupLogo} alt="Yup" className="h-auto w-14 shrink-0 sm:w-18 min-[880px]:w-[clamp(5rem,6vw,7.8rem)]" />
              </div>
            </div>

            {processingOrder && (
              <div className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-xl border border-[#ffe17a]/25 bg-[#08142e]/75 px-4 py-3 text-xs font-semibold text-[#ffe17a] backdrop-blur-sm min-[880px]:mx-0">
                <Clock3 className="size-4" /> Waiting for payment confirmation
              </div>
            )}

            <div className="mx-auto mt-6 grid w-full max-w-130 grid-cols-1 gap-3 sm:grid-cols-2 min-[880px]:mx-0 min-[880px]:mt-[1.5vw]">
              <PressableGradientButton
                type="button"
                onClick={openPurchaseDialog}
                disabled={!purchasesEnabled || areFlagsLoading}
                variant="primary"
                size="sm"
                className="!min-h-12 touch-manipulation gap-2 !text-base disabled:pointer-events-none disabled:opacity-50"
              >
                <TicketIcon className="size-5" />
                {purchasesEnabled ? 'Buy Ticket' : 'Sales Unavailable'}
              </PressableGradientButton>
              <PressableGradientButton asChild variant="secondary" size="sm" className="!min-h-12 !text-base">
                <Link to="/my-ticket">View Ticket <ArrowRight className="size-5" /></Link>
              </PressableGradientButton>
            </div>

            {error && (
              <p role="alert" className="mx-auto mt-5 max-w-lg rounded-xl border border-red-300/25 bg-red-950/75 p-3 text-xs leading-5 text-red-100 min-[880px]:mx-0">{error}</p>
            )}
            {!isLoading && tickets.length === 0 && !error && (
              <p className="mt-3 text-center text-[11px] text-white/55 min-[880px]:text-left">Your purchased tickets will appear after payment confirmation.</p>
            )}
          </div>
        </section>
      </main>

      <PurchaseDialog
        key={purchaseSession}
        open={purchaseOpen}
        resumableOrder={resumableOrder}
        onOpenChange={setPurchaseOpen}
        onFinish={() => void navigate({ to: '/my-ticket' })}
        onPaymentUpdate={(updatedOrder) => {
          setOrders((current) => {
            const exists = current.some((order) => order.id === updatedOrder.id)
            return exists
              ? current.map((order) => order.id === updatedOrder.id ? updatedOrder : order)
              : [updatedOrder, ...current]
          })
          if (updatedOrder.status === 'paid') {
            window.setTimeout(() => void loadData(), 1200)
          }
        }}
      />
    </TicketPageShell>
  )
}
