import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, createFileRoute } from '@tanstack/react-router'
import { AxiosError } from 'axios'
import QRCode from 'qrcode'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LoaderCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
  Ticket as TicketIcon,
} from 'lucide-react'
import {
  claimMyInternalTicket,
  listMyTickets,
  listMyInternalTickets,
  listTicketOrders,
  type ExternalTicket,
  type InternalTicket,
  type TicketOrder,
} from '@/api/tickets'
import { useAuth } from '@/auth/use-auth'
import type { MahasiswaUser } from '@/api/auth'
import { ClaimDialog } from '@/components/tickets/claim-dialog'
import { PurchaseDialog } from '@/components/tickets/purchase-dialog'
import { TicketPass } from '@/components/tickets/ticket-pass'
import { assetUrl } from '@/lib/assets'
import { useFeatureFlags } from '@/feature-flags/use-feature-flags'

const maximaLogo = assetUrl('maximaLogo.png')

export const Route = createFileRoute('/_authenticated/ticket')({
  component: TicketPage,
})

const qrValue = (ticket: ExternalTicket) => ticket.id

const createDownload = async (
  ticket: Pick<ExternalTicket, 'id' | 'name'>,
  qrDataUrl: string,
  variant: 'external' | 'mahasiswa' = 'external',
) => {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const context = canvas.getContext('2d')
  if (!context) return

  context.fillStyle = '#fffaf0'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#a72d16'
  context.fillRect(0, 0, canvas.width, 610)

  context.fillStyle = '#ffffff'
  context.font = '800 34px Arial'
  context.letterSpacing = '8px'
  context.fillText('MAXIMA 2026', 72, 100)
  context.font = '700 76px Georgia'
  context.letterSpacing = '0px'
  context.fillText('The ticket', 72, 290)
  context.fillText('to your night.', 72, 380)
  context.font = '400 28px Arial'
  context.fillStyle = 'rgba(255,255,255,0.72)'
  context.fillText(
    `ONE ADMISSION · ${variant === 'mahasiswa' ? 'MAHASISWA' : 'EXTERNAL'}`,
    72,
    500,
  )

  const qrImage = new Image()
  qrImage.src = qrDataUrl
  await new Promise<void>((resolve, reject) => {
    qrImage.onload = () => resolve()
    qrImage.onerror = () => reject(new Error('Could not render ticket QR code.'))
  })

  context.fillStyle = '#ffffff'
  context.fillRect(125, 690, 830, 830)
  context.drawImage(qrImage, 165, 730, 750, 750)

  context.fillStyle = '#5d392a'
  context.font = '700 22px Arial'
  context.letterSpacing = '4px'
  context.fillText('TICKET HOLDER', 72, 1630)
  context.fillText('TICKET NO.', 720, 1630)
  context.fillStyle = '#26140d'
  context.font = '700 36px Arial'
  context.letterSpacing = '0px'
  context.fillText(ticket.name.slice(0, 28), 72, 1685)
  context.font = '700 34px monospace'
  context.fillText(ticket.id.split('-')[0]?.toUpperCase() ?? ticket.id, 720, 1685)
  context.fillStyle = '#6f4b3a'
  context.font = '500 25px Arial'
  context.fillText('Keep this QR ready at the entrance.', 72, 1810)

  const anchor = document.createElement('a')
  anchor.href = canvas.toDataURL('image/png')
  anchor.download = `maxima-ticket-${ticket.id.split('-')[0]}.png`
  anchor.click()
}

function TicketPage() {
  const { user } = useAuth()
  if (!user) return null
  if (user.role === 'mahasiswa') return <MahasiswaTicketsPage user={user} />
  if (user.role === 'external') return <ExternalTicketsPage />
  return <Navigate to="/dashboard" replace />
}

function MahasiswaTicketsPage({ user }: { user: MahasiswaUser }) {
  const [tickets, setTickets] = useState<InternalTicket[]>([])
  const [qrDataUrl, setQrDataUrl] = useState<string>()
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [claimOpen, setClaimOpen] = useState(false)
  const [isClaiming, setIsClaiming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ticket = tickets[0]

  const loadTicket = useCallback(async (quiet = false) => {
    if (!quiet) setIsRefreshing(true)
    try {
      const nextTickets = await listMyInternalTickets()
      const currentTicket = nextTickets[0]
      if (currentTicket) setTickets([currentTicket])
      const repairedTicket =
        currentTicket && !currentTicket.qrPayload
          ? await claimMyInternalTicket()
          : currentTicket
      setTickets(repairedTicket ? [repairedTicket] : [])
      setError(null)
    } catch {
      setError('We could not check your ticket status. Check your connection and try again.')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadTicket(true)
  }, [loadTicket])

  useEffect(() => {
    let cancelled = false
    setQrDataUrl(undefined)
    if (!ticket?.qrPayload) return
    void QRCode.toDataURL(ticket.qrPayload, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 720,
      color: { dark: '#20110b', light: '#ffffff' },
    }).then((code) => {
      if (!cancelled) setQrDataUrl(code)
    })
    return () => {
      cancelled = true
    }
  }, [ticket?.id, ticket?.qrPayload])

  const claimTicket = async () => {
    setIsClaiming(true)
    setError(null)
    try {
      const claimedTicket = await claimMyInternalTicket()
      setTickets([claimedTicket])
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

  const downloadTicket = () => {
    if (!ticket || !qrDataUrl) return
    void createDownload(
      { id: ticket.id, name: user.name },
      qrDataUrl,
      'mahasiswa',
    )
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#102a38] font-['Poppins',sans-serif] text-white">
      <header className="border-b border-white/10 bg-[#0b202c]/85 backdrop-blur-xl">
        <div className="mx-auto flex min-h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link to="/main" className="inline-flex items-center gap-2 text-sm font-semibold text-white/65 transition-colors hover:text-white">
            <ArrowLeft className="size-4" />
            Back
          </Link>
          <div className="flex items-center gap-2">
            <img src={maximaLogo} alt="" className="h-10 w-auto" />
            <span className="text-xs font-black tracking-[0.2em]">MAXIMA</span>
          </div>
          {ticket ? (
            <div className="inline-flex min-h-10 items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 text-xs font-bold text-emerald-200">
              <CheckCircle2 className="size-4" />
              <span className="hidden sm:inline">Ticket claimed</span>
              <span className="sm:hidden">Claimed</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setClaimOpen(true)}
              disabled={isLoading}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#a72d16] px-4 text-xs font-bold text-white transition-[background-color,transform] duration-150 hover:bg-[#bd381e] active:scale-[0.97] disabled:opacity-45"
            >
              <TicketIcon className="size-4" />
              <span className="hidden sm:inline">Claim ticket</span>
              <span className="sm:hidden">Claim</span>
            </button>
          )}
        </div>
      </header>

      <section className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-10 sm:px-8 lg:px-12">
        <div className="absolute left-1/2 top-44 size-140 -translate-x-1/2 rounded-full bg-[#e1b84c]/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#f1c75b]">Freshman admission</p>
            <h1 className="mt-3 font-['Libre_Baskerville',serif] text-4xl font-bold tracking-[-0.03em] sm:text-5xl">My Ticket</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/55">
              Your student account includes one free admission. Claim it once,
              then keep its unique QR private until you arrive.
            </p>
          </div>
          {!isLoading && (
            <button
              type="button"
              onClick={() => void loadTicket()}
              disabled={isRefreshing}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 text-xs font-semibold text-white/60 transition-[background-color,color,transform] duration-150 hover:bg-white/10 hover:text-white active:scale-[0.97] disabled:opacity-45"
            >
              <RefreshCw className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
        </div>

        {error && !claimOpen && (
          <div role="alert" className="relative mt-7 rounded-2xl border border-red-300/20 bg-red-300/10 p-4 text-sm text-red-100">{error}</div>
        )}

        {isLoading ? (
          <div className="relative grid min-h-[58vh] place-items-center">
            <div className="text-center">
              <LoaderCircle className="mx-auto size-8 animate-spin text-[#f1c75b]" />
              <p className="mt-3 text-sm text-white/50">Checking your ticket…</p>
            </div>
          </div>
        ) : !ticket ? (
          <div className="relative mt-10 grid min-h-[52vh] place-items-center rounded-[2rem] border border-dashed border-white/15 bg-white/[0.035] px-6 py-16 text-center">
            <div className="max-w-md">
              <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#f1c75b]/12 text-[#f1c75b]">
                <TicketIcon className="size-8" />
              </div>
              <h2 className="mt-6 font-['Libre_Baskerville',serif] text-2xl font-bold">Your ticket is ready to claim</h2>
              <p className="mt-3 text-sm leading-6 text-white/55">
                No payment is needed. Confirm your claim and your personal QR
                ticket will appear here immediately.
              </p>
              <div className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/50">
                <ShieldCheck className="size-4 text-emerald-300" />
                Limited to one ticket per mahasiswa
              </div>
              <button
                type="button"
                onClick={() => setClaimOpen(true)}
                className="mt-7 min-h-12 rounded-xl bg-[#a72d16] px-6 text-sm font-bold text-white shadow-[0_7px_0_#681707] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#bd381e] active:translate-y-1 active:scale-[0.98] active:shadow-[0_3px_0_#681707]"
              >
                Claim my free ticket
              </button>
            </div>
          </div>
        ) : (
          <div className="relative mt-10">
            <TicketPass
              ticket={{ id: ticket.id, name: user.name, checkedInAt: ticket.checkedInAt }}
              qrDataUrl={qrDataUrl}
              onDownload={downloadTicket}
              variant="mahasiswa"
              compact
            />
            {!ticket.qrPayload && (
              <p className="mx-auto mt-5 max-w-md text-center text-xs leading-5 text-amber-200/70">
                Your claim is saved, but the QR is still being prepared. Refresh this page in a moment.
              </p>
            )}
          </div>
        )}
      </section>

      <ClaimDialog
        open={claimOpen}
        isClaiming={isClaiming}
        error={claimOpen ? error : null}
        onOpenChange={(open) => {
          if (!isClaiming) {
            setClaimOpen(open)
            if (!open) setError(null)
          }
        }}
        onConfirm={() => void claimTicket()}
      />
    </main>
  )
}

function ExternalTicketsPage() {
  const { isEnabled: isFeatureEnabled, isLoading: areFlagsLoading } = useFeatureFlags()
  const purchasesEnabled = isFeatureEnabled('ticket_purchases')
  const [tickets, setTickets] = useState<ExternalTicket[]>([])
  const [orders, setOrders] = useState<TicketOrder[]>([])
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({})
  const [activeIndex, setActiveIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [purchaseSession, setPurchaseSession] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async (quiet = false) => {
    if (!quiet) setIsRefreshing(true)
    try {
      const [nextTickets, nextOrders] = await Promise.all([
        listMyTickets(),
        listTicketOrders(),
      ])
      setTickets(nextTickets)
      setOrders(nextOrders)
      setError(null)
    } catch {
      setError('We could not load your tickets. Check your connection and try again.')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadData(true)
  }, [loadData])

  const hasProcessingOrder = useMemo(
    () =>
      orders.some(
        (order) =>
          order.status === 'pending' ||
          order.status === 'awaiting_payment' ||
          (order.status === 'paid' &&
            tickets.filter((ticket) => ticket.ticketOrderId === order.id).length <
              order.quantity),
      ),
    [orders, tickets],
  )

  useEffect(() => {
    if (!hasProcessingOrder) return
    const interval = window.setInterval(() => void loadData(true), 4000)
    return () => window.clearInterval(interval)
  }, [hasProcessingOrder, loadData])

  useEffect(() => {
    let cancelled = false
    const missing = tickets.filter((ticket) => !qrCodes[ticket.id])
    if (!missing.length) return

    void Promise.all(
      missing.map(async (ticket) => [
        ticket.id,
        await QRCode.toDataURL(qrValue(ticket), {
          errorCorrectionLevel: 'H',
          margin: 2,
          width: 720,
          color: { dark: '#20110b', light: '#ffffff' },
        }),
      ] as const),
    ).then((generated) => {
      if (!cancelled) {
        setQrCodes((current) => ({ ...current, ...Object.fromEntries(generated) }))
      }
    })

    return () => {
      cancelled = true
    }
  }, [qrCodes, tickets])

  useEffect(() => {
    if (activeIndex >= tickets.length) setActiveIndex(Math.max(0, tickets.length - 1))
  }, [activeIndex, tickets.length])

  const downloadTicket = (ticket: ExternalTicket) => {
    const code = qrCodes[ticket.id]
    if (code) void createDownload(ticket, code)
  }

  const processingCount = orders.filter(
    (order) => order.status === 'pending' || order.status === 'awaiting_payment',
  ).length
  const purchasedTicketCount = tickets.filter((ticket) => ticket.paidAt !== null).length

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
    <main className="min-h-screen overflow-hidden bg-[#102a38] font-['Poppins',sans-serif] text-white">
      <header className="border-b border-white/10 bg-[#0b202c]/85 backdrop-blur-xl">
        <div className="mx-auto flex min-h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link to="/main" className="inline-flex items-center gap-2 text-sm font-semibold text-white/65 transition-colors hover:text-white">
            <ArrowLeft className="size-4" />
            Back
          </Link>
          <div className="flex items-center gap-2">
            <img src={maximaLogo} alt="" className="h-10 w-auto" />
            <span className="text-xs font-black tracking-[0.2em]">MAXIMA</span>
          </div>
          <button
            type="button"
            onClick={openPurchaseDialog}
            disabled={!purchasesEnabled || areFlagsLoading}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#a72d16] px-4 text-xs font-bold text-white transition-[background-color,transform] duration-150 hover:bg-[#bd381e] active:scale-[0.97]"
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">{purchasesEnabled ? 'Buy tickets' : 'Sales unavailable'}</span>
            <span className="sm:hidden">Buy</span>
          </button>
        </div>
      </header>

      <section className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-10 sm:px-8 lg:px-12">
        <div className="absolute left-1/2 top-44 size-140 -translate-x-1/2 rounded-full bg-[#e1b84c]/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#f1c75b]">Admission passes</p>
            <h1 className="mt-3 font-['Libre_Baskerville',serif] text-4xl font-bold tracking-[-0.03em] sm:text-5xl">My Tickets</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/55">Show your ticket QR at the entrance. Each code is unique, so keep it private.</p>
          </div>
          {!isLoading && (
            <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
              <div
                className="inline-flex min-h-12 items-center gap-3 rounded-2xl border border-[#f1c75b]/25 bg-[#f1c75b]/10 px-4 text-[#ffe69a]"
                aria-label={`${purchasedTicketCount} paid ${purchasedTicketCount === 1 ? 'ticket' : 'tickets'} purchased`}
              >
                <TicketIcon className="size-5 shrink-0" aria-hidden="true" />
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black tabular-nums">
                    {purchasedTicketCount}
                  </span>
                  <span className="text-xs font-semibold text-[#ffe69a]/70">
                    {purchasedTicketCount === 1 ? 'ticket bought' : 'tickets bought'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void loadData()}
                disabled={isRefreshing}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 text-xs font-semibold text-white/60 transition-[background-color,color,transform] duration-150 hover:bg-white/10 hover:text-white active:scale-[0.97] disabled:opacity-45"
              >
                <RefreshCw className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
                <span className="sr-only sm:hidden">Refresh tickets</span>
              </button>
            </div>
          )}
        </div>

        {hasProcessingOrder && (
          <div className="relative mt-7 flex items-start gap-3 rounded-2xl border border-[#f1c75b]/25 bg-[#f1c75b]/10 p-4 text-[#ffe69a]">
            <Clock3 className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">
                {processingCount > 0 ? 'Waiting for payment confirmation' : 'Preparing your tickets'}
              </p>
              <p className="mt-1 text-xs leading-5 text-[#ffe69a]/70">This page refreshes automatically. Tickets appear after Midtrans confirms payment.</p>
            </div>
          </div>
        )}

        {error && (
          <div role="alert" className="relative mt-7 rounded-2xl border border-red-300/20 bg-red-300/10 p-4 text-sm text-red-100">{error}</div>
        )}

        {isLoading ? (
          <div className="relative grid min-h-[58vh] place-items-center">
            <div className="text-center">
              <LoaderCircle className="mx-auto size-8 animate-spin text-[#f1c75b]" />
              <p className="mt-3 text-sm text-white/50">Loading your tickets…</p>
            </div>
          </div>
        ) : tickets.length === 0 ? (
          <div className="relative mt-10 grid min-h-[52vh] place-items-center rounded-[2rem] border border-dashed border-white/15 bg-white/[0.035] px-6 py-16 text-center">
            <div className="max-w-md">
              <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#f1c75b]/12 text-[#f1c75b]">
                <TicketIcon className="size-8" />
              </div>
              <h2 className="mt-6 font-['Libre_Baskerville',serif] text-2xl font-bold">No tickets yet</h2>
              <p className="mt-3 text-sm leading-6 text-white/55">Buy your MAXIMA 2026 admission now. Your ticket will appear here as soon as payment is confirmed.</p>
              <button
                type="button"
                onClick={openPurchaseDialog}
                disabled={!purchasesEnabled || areFlagsLoading}
                className="mt-7 min-h-12 rounded-xl bg-[#a72d16] px-6 text-sm font-bold text-white shadow-[0_7px_0_#681707] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#bd381e] active:translate-y-1 active:scale-[0.98] active:shadow-[0_3px_0_#681707]"
              >
                {purchasesEnabled ? 'Buy your ticket · Rp60.000' : 'Ticket sales are unavailable'}
              </button>
            </div>
          </div>
        ) : (
          <div className="relative mt-10">
            <div className="md:hidden">
              <TicketPass
                ticket={tickets[activeIndex]}
                qrDataUrl={qrCodes[tickets[activeIndex].id]}
                onDownload={() => downloadTicket(tickets[activeIndex])}
                compact
              />
              {tickets.length > 1 && (
                <div className="mx-auto mt-6 flex max-w-88 items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveIndex((current) => Math.max(0, current - 1))}
                    disabled={activeIndex === 0}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-bold transition-[background-color,transform] duration-150 hover:bg-white/10 active:scale-[0.96] disabled:opacity-30"
                  >
                    <ChevronLeft className="size-4" /> Previous
                  </button>
                  <span className="text-xs font-semibold text-white/45">{activeIndex + 1} / {tickets.length}</span>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((current) => Math.min(tickets.length - 1, current + 1))}
                    disabled={activeIndex === tickets.length - 1}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-bold transition-[background-color,transform] duration-150 hover:bg-white/10 active:scale-[0.96] disabled:opacity-30"
                  >
                    Next <ChevronRight className="size-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="-mx-8 hidden snap-x snap-mandatory gap-7 overflow-x-auto px-8 pb-12 pt-2 [scrollbar-color:rgba(255,255,255,0.2)_transparent] md:flex lg:-mx-12 lg:px-12">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="snap-center">
                  <TicketPass
                    ticket={ticket}
                    qrDataUrl={qrCodes[ticket.id]}
                    onDownload={() => downloadTicket(ticket)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <PurchaseDialog
        key={purchaseSession}
        open={purchaseOpen}
        resumableOrder={resumableOrder}
        onOpenChange={setPurchaseOpen}
        onPaymentUpdate={(updatedOrder) => {
          setOrders((current) => {
            const exists = current.some((order) => order.id === updatedOrder.id)
            return exists
              ? current.map((order) =>
                  order.id === updatedOrder.id ? updatedOrder : order,
                )
              : [updatedOrder, ...current]
          })
          if (updatedOrder.status === 'paid') {
            window.setTimeout(() => void loadData(true), 1200)
          }
        }}
      />
    </main>
  )
}
