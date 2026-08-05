import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, createFileRoute } from '@tanstack/react-router'
import QRCode from 'qrcode'
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  LoaderCircle,
  RefreshCw,
  Ticket as TicketIcon,
} from 'lucide-react'
import {
  claimMyInternalTicket,
  listMyInternalTickets,
  listMyTickets,
  listTicketOrders,
  type ExternalTicket,
  type InternalTicket,
  type TicketOrder,
} from '@/api/tickets'
import type { MahasiswaUser } from '@/api/auth'
import { useAuth } from '@/auth/use-auth'
import { createTicketDownload } from '@/components/tickets/ticket-download'
import { TicketPageShell } from '@/components/tickets/ticket-page-shell'
import { TicketPass } from '@/components/tickets/ticket-pass'

export const Route = createFileRoute('/_authenticated/my-ticket')({
  component: MyTicketPage,
})

function MyTicketPage() {
  const { user } = useAuth()

  if (!user) return null
  if (user.role === 'mahasiswa') return <MahasiswaTicketView user={user} />
  if (user.role === 'external') return <ExternalTicketView />
  return <Navigate to="/main" replace />
}

function ViewHeader({ plural = false }: { plural?: boolean }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#ffe69a]">Admission {plural ? 'passes' : 'pass'}</p>
      <h1 className="mt-3 font-['Libre_Baskerville',serif] text-4xl font-bold tracking-[-0.035em] sm:text-5xl">
        My Ticket{plural ? 's' : ''}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">
        Show this QR at the entrance. Each code is unique, so keep it private.
      </p>
    </div>
  )
}

function EmptyTicketState({ isLoading }: { isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="grid min-h-[48vh] place-items-center text-center">
        <div>
          <LoaderCircle className="mx-auto size-8 animate-spin text-[#ffe69a]" />
          <p className="mt-3 text-sm text-white/60">Loading your ticket…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-10 grid min-h-72 place-items-center rounded-[2rem] border border-dashed border-white/25 bg-[#0a1024]/55 px-6 py-12 text-center backdrop-blur-md">
      <div className="max-w-md">
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-white/10 text-[#ffe69a]">
          <TicketIcon className="size-8" />
        </div>
        <h2 className="mt-6 font-['Libre_Baskerville',serif] text-2xl font-bold">No ticket to show yet</h2>
        <p className="mt-3 text-sm leading-6 text-white/65">Claim or buy your admission first, then return here to view its QR.</p>
        <Link to="/ticket" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[#a72d16] px-5 text-sm font-bold text-white">
          Go to ticket page
        </Link>
      </div>
    </div>
  )
}

function MahasiswaTicketView({ user }: { user: MahasiswaUser }) {
  const [ticket, setTicket] = useState<InternalTicket>()
  const [qrDataUrl, setQrDataUrl] = useState<string>()
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadTicket = useCallback(async (refresh = false) => {
    if (refresh) setIsRefreshing(true)
    try {
      const tickets = await listMyInternalTickets()
      const currentTicket = tickets[0]
      const readyTicket = currentTicket && !currentTicket.qrPayload
        ? await claimMyInternalTicket()
        : currentTicket
      setTicket(readyTicket)
      setError(null)
    } catch {
      setError('We could not load your ticket. Check your connection and try again.')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadTicket()
  }, [loadTicket])

  useEffect(() => {
    if (!ticket?.qrPayload) {
      setQrDataUrl(undefined)
      return
    }
    let cancelled = false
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

  return (
    <TicketPageShell>
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <ViewHeader />
          {!isLoading && (
            <button
              type="button"
              onClick={() => void loadTicket(true)}
              disabled={isRefreshing}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-[#0a1024]/55 px-4 text-xs font-semibold text-white/75 backdrop-blur transition-colors hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`} /> Refresh
            </button>
          )}
        </div>

        {error && <p role="alert" className="mt-6 rounded-xl border border-red-300/25 bg-red-950/60 p-4 text-sm text-red-100">{error}</p>}
        {!ticket ? (
          <EmptyTicketState isLoading={isLoading} />
        ) : (
          <div className="mt-10">
            <TicketPass
              ticket={{ id: ticket.id, name: user.name, checkedInAt: ticket.checkedInAt }}
              qrDataUrl={qrDataUrl}
              onDownload={() => {
                if (qrDataUrl) void createTicketDownload({ id: ticket.id, name: user.name }, qrDataUrl, 'mahasiswa')
              }}
              variant="mahasiswa"
              compact
            />
          </div>
        )}
      </main>
    </TicketPageShell>
  )
}

function ExternalTicketView() {
  const [tickets, setTickets] = useState<ExternalTicket[]>([])
  const [orders, setOrders] = useState<TicketOrder[]>([])
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({})
  const [activeIndex, setActiveIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async (refresh = false) => {
    if (refresh) setIsRefreshing(true)
    try {
      const [nextTickets, nextOrders] = await Promise.all([listMyTickets(), listTicketOrders()])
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
    void loadData()
  }, [loadData])

  const hasProcessingOrder = orders.some((order) =>
    order.status === 'pending' ||
    order.status === 'awaiting_payment' ||
    (order.status === 'paid' && tickets.filter((ticket) => ticket.ticketOrderId === order.id).length < order.quantity),
  )

  useEffect(() => {
    if (!hasProcessingOrder) return
    const interval = window.setInterval(() => void loadData(), 4000)
    return () => window.clearInterval(interval)
  }, [hasProcessingOrder, loadData])

  useEffect(() => {
    let cancelled = false
    const missing = tickets.filter((ticket) => !qrCodes[ticket.id])
    if (!missing.length) return
    void Promise.all(
      missing.map(async (ticket) => [
        ticket.id,
        await QRCode.toDataURL(ticket.id, {
          errorCorrectionLevel: 'H',
          margin: 2,
          width: 720,
          color: { dark: '#20110b', light: '#ffffff' },
        }),
      ] as const),
    ).then((generated) => {
      if (!cancelled) setQrCodes((current) => ({ ...current, ...Object.fromEntries(generated) }))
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
    if (code) void createTicketDownload(ticket, code)
  }

  return (
    <TicketPageShell>
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <ViewHeader plural />
          {!isLoading && (
            <button
              type="button"
              onClick={() => void loadData(true)}
              disabled={isRefreshing}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-[#0a1024]/55 px-4 text-xs font-semibold text-white/75 backdrop-blur transition-colors hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`} /> Refresh
            </button>
          )}
        </div>

        {hasProcessingOrder && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#ffe69a]/25 bg-[#0a1024]/65 p-4 text-[#ffe69a] backdrop-blur-md">
            <Clock3 className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">Preparing your tickets</p>
              <p className="mt-1 text-xs text-white/60">This page refreshes automatically after payment confirmation.</p>
            </div>
          </div>
        )}
        {error && <p role="alert" className="mt-6 rounded-xl border border-red-300/25 bg-red-950/60 p-4 text-sm text-red-100">{error}</p>}

        {tickets.length === 0 ? (
          <EmptyTicketState isLoading={isLoading} />
        ) : (
          <div className="mt-10">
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
                    className="inline-flex min-h-11 items-center gap-1 rounded-full border border-white/20 bg-[#0a1024]/60 px-4 text-xs font-bold backdrop-blur disabled:opacity-30"
                  >
                    <ChevronLeft className="size-4" /> Previous
                  </button>
                  <span className="text-xs font-semibold text-white/65">{activeIndex + 1} / {tickets.length}</span>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((current) => Math.min(tickets.length - 1, current + 1))}
                    disabled={activeIndex === tickets.length - 1}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full border border-white/20 bg-[#0a1024]/60 px-4 text-xs font-bold backdrop-blur disabled:opacity-30"
                  >
                    Next <ChevronRight className="size-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="-mx-8 hidden snap-x snap-mandatory gap-7 overflow-x-auto px-8 pb-12 pt-2 md:flex lg:-mx-12 lg:px-12">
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
      </main>
    </TicketPageShell>
  )
}
