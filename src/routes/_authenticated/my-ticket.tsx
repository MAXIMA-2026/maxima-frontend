import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import QRCode from 'qrcode'
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  LoaderCircle,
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
import type { MahasiswaUser } from '@/types/auth'
import { useAuth } from '@/contexts/AuthContext'
import { createTicketDownload } from '@/components/tickets/ticket-download'
import { TicketPageShell } from '@/components/tickets/ticket-page-shell'
import { TicketPass } from '@/components/tickets/ticket-pass'
import { useFeatureFlags } from '@/feature-flags/use-feature-flags'

export const Route = createFileRoute('/_authenticated/my-ticket')({
  component: MyTicketPage,
})

function MyTicketPage() {
  const { user } = useAuth()
  const { isEnabled, isLoading } = useFeatureFlags()

  if (!user) return null
  if (isLoading) return null
  if (!isEnabled('ticket_purchases')) return <Navigate to="/main" replace />
  if (user.role === 'mahasiswa') return <MahasiswaTicketView user={user} />
  if (user.role === 'external') return <ExternalTicketView />
  return <Navigate to="/main" replace />
}

function ViewHeader({ plural = false }: { plural?: boolean }) {
  const { t } = useTranslation()

  return (
    <div className="flex items-start justify-center gap-6 text-center md:justify-between md:text-left">
      <div>
        <h1 className="font-['Libre_Baskerville',serif] text-4xl font-bold tracking-[-0.035em] sm:text-5xl lg:text-[3.25rem]">
          {plural ? t('myTicket.titlePlural') : t('myTicket.title')}
        </h1>
        <p className="mt-1 max-w-xl text-xs leading-5 text-white/75 sm:text-sm md:mt-0">
          {t('myTicket.description')}
        </p>
      </div>
    </div>
  )
}

function EmptyTicketState({ isLoading }: { isLoading: boolean }) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div className="grid min-h-[48vh] place-items-center text-center">
        <div>
          <LoaderCircle className="mx-auto size-8 animate-spin text-[#ffe69a]" />
          <p className="mt-3 text-sm text-white/60">{t('myTicket.loading')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-10 grid min-h-72 place-items-center rounded-4xl border border-dashed border-white/25 bg-[#0a1024]/55 px-6 py-12 text-center backdrop-blur-md">
      <div className="max-w-md">
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-white/10 text-[#ffe69a]">
          <TicketIcon className="size-8" />
        </div>
        <h2 className="mt-6 font-['Libre_Baskerville',serif] text-2xl font-bold">{t('myTicket.emptyTitle')}</h2>
        <p className="mt-3 text-sm leading-6 text-white/65">{t('myTicket.emptyDescription')}</p>
        <Link to="/ticket" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[#a72d16] px-5 text-sm font-bold text-white">
          {t('myTicket.goToTicket')}
        </Link>
      </div>
    </div>
  )
}

function TicketPagination({
  activeIndex,
  count,
  onPrevious,
  onNext,
}: {
  activeIndex: number
  count: number
  onPrevious: () => void
  onNext: () => void
}) {
  const { t } = useTranslation()

  if (count <= 1) return null

  return (
    <div className="mx-auto mt-5 flex max-w-sm items-center justify-center gap-4">
      <button
        type="button"
        onClick={onPrevious}
        disabled={activeIndex === 0}
        className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#f1f7b0] bg-[#8e2a16] px-4 text-xs font-bold text-[#f1f7b0] transition-colors hover:bg-[#a72d16] disabled:pointer-events-none disabled:opacity-35"
      >
        <ChevronLeft className="size-4" /> {t('myTicket.previous')}
      </button>
      <span className="text-xs font-semibold tabular-nums text-white/75">
        {activeIndex + 1} / {count}
      </span>
      <button
        type="button"
        onClick={onNext}
        disabled={activeIndex === count - 1}
        className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#f1f7b0] bg-[#8e2a16] px-4 text-xs font-bold text-[#f1f7b0] transition-colors hover:bg-[#a72d16] disabled:pointer-events-none disabled:opacity-35"
      >
        {t('myTicket.next')} <ChevronRight className="size-4" />
      </button>
    </div>
  )
}

function MahasiswaTicketView({ user }: { user: MahasiswaUser }) {
  const { t } = useTranslation()
  const [ticket, setTicket] = useState<InternalTicket>()
  const [qrDataUrl, setQrDataUrl] = useState<string>()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadTicket = useCallback(async () => {
    try {
      const tickets = await listMyInternalTickets()
      const currentTicket = tickets[0]
      const readyTicket = currentTicket && !currentTicket.qrPayload
        ? await claimMyInternalTicket()
        : currentTicket
      setTicket(readyTicket)
      setError(null)
    } catch {
      setError(t('myTicket.loadOneFailed'))
    } finally {
      setIsLoading(false)
    }
  }, [t])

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
      <main className="mx-auto w-full max-w-360 flex-1 px-5 pb-32 pt-10 sm:px-8 md:px-[5vw] md:pb-[10vw] md:pt-[4vw]">
        <ViewHeader />

        {error && <p role="alert" className="mt-6 rounded-xl border border-red-300/25 bg-red-950/60 p-4 text-sm text-red-100">{error}</p>}
        {!ticket ? (
          <EmptyTicketState isLoading={isLoading} />
        ) : (
          <div className="mt-6 md:mt-7">
            <TicketPass
              ticket={{ id: ticket.id, name: user.name, checkedInAt: ticket.checkedInAt }}
              qrDataUrl={qrDataUrl}
              onDownload={() => {
                if (qrDataUrl) void createTicketDownload({ id: ticket.id, name: user.name }, qrDataUrl, 'mahasiswa')
              }}
              variant="mahasiswa"
            />
          </div>
        )}
      </main>
    </TicketPageShell>
  )
}

function ExternalTicketView() {
  const { t } = useTranslation()
  const [tickets, setTickets] = useState<ExternalTicket[]>([])
  const [orders, setOrders] = useState<TicketOrder[]>([])
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({})
  const [activeIndex, setActiveIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    try {
      const [nextTickets, nextOrders] = await Promise.all([listMyTickets(), listTicketOrders()])
      setTickets(nextTickets)
      setOrders(nextOrders)
      setError(null)
    } catch {
      setError(t('myTicket.loadManyFailed'))
    } finally {
      setIsLoading(false)
    }
  }, [t])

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
    const missing = tickets.filter((ticket) => ticket.qrPayload && !qrCodes[ticket.id])
    if (!missing.length) return
    void Promise.all(
      missing.map(async (ticket) => [
        ticket.id,
        await QRCode.toDataURL(ticket.qrPayload!, {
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
      <main className="mx-auto w-full max-w-360 flex-1 px-5 pb-32 pt-10 sm:px-8 md:px-[5vw] md:pb-[10vw] md:pt-[4vw]">
        <ViewHeader plural />

        {hasProcessingOrder && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#ffe69a]/25 bg-[#0a1024]/65 p-4 text-[#ffe69a] backdrop-blur-md">
            <Clock3 className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">{t('myTicket.preparing')}</p>
              <p className="mt-1 text-xs text-white/60">{t('myTicket.refreshing')}</p>
            </div>
          </div>
        )}
        {error && <p role="alert" className="mt-6 rounded-xl border border-red-300/25 bg-red-950/60 p-4 text-sm text-red-100">{error}</p>}

        {tickets.length === 0 ? (
          <EmptyTicketState isLoading={isLoading} />
        ) : (
          <div className="mt-6 md:mt-7">
            <TicketPass
              ticket={tickets[activeIndex]}
              qrDataUrl={qrCodes[tickets[activeIndex].id]}
              onDownload={() => downloadTicket(tickets[activeIndex])}
            />
            <TicketPagination
              activeIndex={activeIndex}
              count={tickets.length}
              onPrevious={() => setActiveIndex((current) => Math.max(0, current - 1))}
              onNext={() => setActiveIndex((current) => Math.min(tickets.length - 1, current + 1))}
            />
          </div>
        )}
      </main>
    </TicketPageShell>
  )
}
