import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { AxiosError } from 'axios'
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Gift,
  LoaderCircle,
  ShoppingBag,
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
import { useAuth } from '@/contexts/AuthContext'
import type { MahasiswaUser } from '@/types/auth'
import { ClaimDialog } from '@/components/tickets/claim-dialog'
import { PurchaseDialog } from '@/components/tickets/purchase-dialog'
import { TicketPageShell } from '@/components/tickets/ticket-page-shell'
import { useFeatureFlags } from '@/feature-flags/use-feature-flags'

export const Route = createFileRoute('/_authenticated/ticket')({
  component: TicketPage,
})

function TicketPage() {
  const { user } = useAuth()

  if (!user) return null
  if (user.role === 'mahasiswa') return <MahasiswaClaimPage user={user} />
  if (user.role === 'external') return <ExternalPurchasePage />
  return <Navigate to="/main" replace />
}

function PageHeading({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#ffe69a]">{eyebrow}</p>
      <h1 className="mt-4 font-['Libre_Baskerville',serif] text-4xl font-bold tracking-[-0.035em] text-white sm:text-5xl">
        {title}
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/70 sm:text-base">{copy}</p>
    </div>
  )
}

function MahasiswaClaimPage({ user }: { user: MahasiswaUser }) {
  const [ticket, setTicket] = useState<InternalTicket>()
  const [isLoading, setIsLoading] = useState(true)
  const [isClaiming, setIsClaiming] = useState(false)
  const [claimOpen, setClaimOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
    <TicketPageShell>
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
        <PageHeading
          eyebrow="Mahasiswa admission"
          title="Claim your ticket"
          copy={`Hi ${user.name.split(' ')[0]}, your student account includes one free MAXIMA 2026 admission.`}
        />

        <section className="mx-auto mt-10 w-full max-w-xl overflow-hidden rounded-4xl border border-white/45 bg-[#fffaf0]/95 text-[#28150e] shadow-[0_28px_90px_rgba(0,0,0,0.34)] backdrop-blur">
          <div className="h-2 bg-[linear-gradient(90deg,#f1c75b,#a72d16,#f1c75b)]" />
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            {isLoading ? (
              <div className="grid min-h-52 place-items-center">
                <div>
                  <LoaderCircle className="mx-auto size-8 animate-spin text-[#a72d16]" />
                  <p className="mt-3 text-sm text-[#57301e]/60">Checking your claim…</p>
                </div>
              </div>
            ) : ticket ? (
              <>
                <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="size-8" />
                </div>
                <h2 className="mt-6 font-['Libre_Baskerville',serif] text-2xl font-bold">Your ticket is claimed</h2>
                <p className="mt-3 text-sm leading-6 text-[#57301e]/65">
                  Your unique QR is ready on the separate ticket viewing page.
                </p>
                <Link
                  to="/my-ticket"
                  className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#a72d16] px-6 text-sm font-bold text-white shadow-[0_7px_0_#681707] transition-[transform,box-shadow] active:translate-y-1 active:shadow-[0_3px_0_#681707]"
                >
                  View my ticket <ArrowRight className="size-4" />
                </Link>
              </>
            ) : (
              <>
                <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#fff0cf] text-[#a72d16]">
                  <Gift className="size-8" />
                </div>
                <h2 className="mt-6 font-['Libre_Baskerville',serif] text-2xl font-bold">One free admission is reserved for you</h2>
                <p className="mt-3 text-sm leading-6 text-[#57301e]/65">
                  Claim once with this account. Your ticket is personal and cannot be transferred.
                </p>
                <button
                  type="button"
                  onClick={() => setClaimOpen(true)}
                  className="mt-7 min-h-12 rounded-xl bg-[#a72d16] px-6 text-sm font-bold text-white shadow-[0_7px_0_#681707] transition-[transform,box-shadow] active:translate-y-1 active:shadow-[0_3px_0_#681707]"
                >
                  Claim my free ticket
                </button>
              </>
            )}

            {error && !claimOpen && (
              <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">
                {error}
              </p>
            )}
          </div>
        </section>
      </main>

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
    </TicketPageShell>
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
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
        <PageHeading
          eyebrow="External admission"
          title="Buy your ticket"
          copy="Get your MAXIMA 2026 admission here. You can buy up to five tickets in one order."
        />

        <section className="mx-auto mt-10 w-full max-w-xl overflow-hidden rounded-4xl border border-white/45 bg-[#fffaf0]/95 text-[#28150e] shadow-[0_28px_90px_rgba(0,0,0,0.34)] backdrop-blur">
          <div className="h-2 bg-[linear-gradient(90deg,#f1c75b,#a72d16,#f1c75b)]" />
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#fff0cf] text-[#a72d16]">
              <ShoppingBag className="size-8" />
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-[#a72d16]">MAXIMA 2026</p>
            <h2 className="mt-2 font-['Libre_Baskerville',serif] text-3xl font-bold">Rp60.000 <span className="text-base font-normal text-[#57301e]/55">/ ticket</span></h2>
            <p className="mt-3 text-sm leading-6 text-[#57301e]/65">Each purchased ticket gets its own unique entrance QR.</p>

            {processingOrder && (
              <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                <Clock3 className="size-4" /> Waiting for payment confirmation
              </div>
            )}

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={openPurchaseDialog}
                disabled={!purchasesEnabled || areFlagsLoading}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#a72d16] px-6 text-sm font-bold text-white shadow-[0_7px_0_#681707] transition-[transform,box-shadow] active:translate-y-1 active:shadow-[0_3px_0_#681707] disabled:opacity-50"
              >
                <TicketIcon className="size-4" />
                {purchasesEnabled ? 'Buy ticket' : 'Sales unavailable'}
              </button>
              {!isLoading && tickets.length > 0 && (
                <Link
                  to="/my-ticket"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#57301e]/20 px-6 text-sm font-bold text-[#57301e] transition-colors hover:bg-[#57301e]/5"
                >
                  View my tickets <ArrowRight className="size-4" />
                </Link>
              )}
            </div>

            {error && (
              <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">{error}</p>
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
