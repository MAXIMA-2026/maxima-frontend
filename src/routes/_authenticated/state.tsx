import { useMemo, useState } from 'react'
import { isAxiosError } from 'axios'
import { Navigate, createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, Check, Clock3, LoaderCircle, MapPin, ShieldAlert, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import {
  listMyStateRegistrations,
  listStateSessions,
  submitStateSelection,
  type StateRegistration,
  type StateSession,
} from '@/api/state'
import { TicketPageShell } from '@/components/tickets/ticket-page-shell'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from '@/components/ui/toaster'
import { useAuth } from '@/contexts/AuthContext'

const stateSessionsKey = ['state', 'sessions'] as const
const myStateRegistrationsKey = ['state', 'registrations', 'me'] as const

export const Route = createFileRoute('/_authenticated/state')({
  component: StatePage,
})

const jakartaDateKey = (value: string) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
  }).formatToParts(new Date(value))
  const part = (type: 'day' | 'month' | 'year') => parts.find((item) => item.type === type)?.value ?? ''
  return `${part('year')}-${part('month')}-${part('day')}`
}

const formatDate = (value: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'Asia/Jakarta' }).format(new Date(value))

const formatTime = (value: string, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(value))

const getErrorMessage = (error: unknown, fallback: string) => {
  if (!isAxiosError(error)) return fallback
  const message = error.response?.data?.message
  return typeof message === 'string' ? message : fallback
}

function ScheduleDetails({
  scheduledAt,
  endsAt,
  location,
  locale,
}: {
  scheduledAt: string
  endsAt: string
  location: string
  locale: string
}) {
  return (
    <div className="mt-3 grid gap-2 text-xs text-white/70">
      <span className="flex items-center gap-2">
        <Clock3 className="size-4 shrink-0 text-[#ffe69a]" />
        {formatTime(scheduledAt, locale)}–{formatTime(endsAt, locale)} WIB
      </span>
      <span className="flex items-start gap-2">
        <MapPin className="mt-0.5 size-4 shrink-0 text-[#ffe69a]" />
        {location}
      </span>
    </div>
  )
}

function CurrentSchedule({ registrations }: { registrations: StateRegistration[] }) {
  const { i18n, t } = useTranslation()
  const locale = i18n.language === 'id' ? 'id-ID' : 'en-US'

  if (registrations.length === 0) return null

  return (
    <section className="mt-8" aria-labelledby="current-state-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="current-state-title" className="font-['Libre_Baskerville',serif] text-2xl font-bold">
            {t('state.currentTitle')}
          </h2>
          <p className="mt-1 text-sm text-white/60">{t('state.currentDescription')}</p>
        </div>
        <span className="rounded-full border border-emerald-300/25 bg-emerald-950/45 px-3 py-1 text-xs font-semibold text-emerald-100">
          {t('state.choicesUsed', { count: registrations.length })}
        </span>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {[...registrations]
          .sort((first, second) => new Date(first.scheduledAt).getTime() - new Date(second.scheduledAt).getTime())
          .map((registration) => (
            <article
              key={registration.id}
              className="rounded-3xl border border-emerald-300/20 bg-emerald-950/35 p-5 backdrop-blur-md"
            >
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-200">{t('state.registered')}</p>
              <h3 className="mt-2 text-lg font-bold">{registration.stateName}</h3>
              <p className="mt-1 text-sm text-white/55">{registration.namaOrganisasi}</p>
              <div className="mt-4 flex items-start gap-2 text-sm font-semibold text-white/85">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-[#ffe69a]" />
                {formatDate(registration.scheduledAt, locale)}
              </div>
              <ScheduleDetails {...registration} locale={locale} />
            </article>
          ))}
      </div>
    </section>
  )
}

function SessionCard({
  session,
  selected,
  registered,
  disabledReason,
  locale,
  onSelect,
}: {
  session: StateSession
  selected: boolean
  registered: boolean
  disabledReason: string | null
  locale: string
  onSelect: () => void
}) {
  const { t } = useTranslation()
  const full = session.quota !== null && session.registrationCount >= session.quota
  const remaining = session.quota === null ? null : Math.max(session.quota - session.registrationCount, 0)
  const disabled = registered || (!selected && (full || disabledReason !== null))

  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className={`relative flex min-h-64 w-full flex-col overflow-hidden rounded-3xl border p-5 text-left shadow-xl outline-none transition-[border-color,background-color,transform] duration-150 ease-out active:scale-[0.98] focus-visible:ring-3 focus-visible:ring-[#ffe69a]/60 disabled:cursor-not-allowed disabled:opacity-55 ${
        selected ? 'border-[#ffe69a] bg-[#19213c]/95' : 'border-white/15 bg-[#0a1024]/78'
      }`}
    >
      {session.imageUrl ? (
        <img className="absolute inset-0 size-full object-cover opacity-20" src={session.imageUrl} alt="" />
      ) : null}
      <span
        className="absolute inset-0 bg-gradient-to-t from-[#070b18] via-[#070b18]/80 to-[#070b18]/35"
        aria-hidden="true"
      />
      <span className="relative flex w-full items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-xs font-bold uppercase tracking-[0.14em] text-[#ffe69a]">
            {session.namaOrganisasi}
          </span>
          <span className="mt-2 block text-xl font-bold leading-tight text-white">{session.stateName}</span>
        </span>
        <span
          className={`grid size-7 shrink-0 place-items-center rounded-full border ${selected ? 'border-[#ffe69a] bg-[#ffe69a] text-[#07101f]' : 'border-white/35 bg-black/20'}`}
        >
          {selected ? <Check className="size-4" /> : null}
        </span>
      </span>
      {session.description ? (
        <span className="relative mt-3 line-clamp-3 text-sm leading-6 text-white/65">{session.description}</span>
      ) : null}
      <span className="relative mt-auto block pt-5">
        <ScheduleDetails {...session} locale={locale} />
        <span
          className={`mt-4 flex items-center gap-2 text-xs font-semibold ${full ? 'text-red-200' : 'text-white/70'}`}
        >
          <Users className="size-4" />
          {session.quota === null
            ? t('state.quotaTbd')
            : full
              ? t('state.full')
              : t('state.spotsLeft', { count: remaining })}
        </span>
        <span className="mt-3 block text-xs text-white/55">
          {registered
            ? t('state.registered')
            : (disabledReason ?? (selected ? t('state.selected') : t('state.select')))}
        </span>
      </span>
    </button>
  )
}

function ConfirmationDialog({
  open,
  sessions,
  pending,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  sessions: StateSession[]
  pending: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}) {
  const { i18n, t } = useTranslation()
  const locale = i18n.language === 'id' ? 'id-ID' : 'en-US'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto border-white/15 bg-[#0a1024] text-white">
        <DialogHeader>
          <DialogTitle>{t('state.confirmationTitle')}</DialogTitle>
          <DialogDescription className="leading-6 text-white/60">
            {t('state.confirmationDescription')}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          {sessions.map((session) => (
            <div key={session.id} className="rounded-2xl border border-white/12 bg-white/5 p-4">
              <p className="font-bold">{session.stateName}</p>
              <p className="mt-1 text-xs text-white/55">{session.namaOrganisasi}</p>
              <p className="mt-3 text-sm text-white/80">{formatDate(session.scheduledAt, locale)}</p>
              <ScheduleDetails {...session} locale={locale} />
            </div>
          ))}
        </div>
        <div className="flex gap-3 rounded-2xl border border-amber-300/20 bg-amber-950/30 p-4 text-sm leading-6 text-amber-100">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" />
          {t('state.currentDescription')}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" disabled={pending} onClick={() => onOpenChange(false)}>
            {t('state.cancel')}
          </Button>
          <Button type="button" disabled={pending} onClick={onConfirm}>
            {pending ? <LoaderCircle className="size-4 animate-spin" /> : null}
            {pending ? t('state.submitting') : t('state.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function StatePage() {
  const { user } = useAuth()
  const { i18n, t } = useTranslation()
  const queryClient = useQueryClient()
  const locale = i18n.language === 'id' ? 'id-ID' : 'en-US'
  const isMahasiswa = user?.role === 'mahasiswa'
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [confirmOpen, setConfirmOpen] = useState(false)

  const sessionsQuery = useQuery({
    queryKey: stateSessionsKey,
    queryFn: listStateSessions,
    enabled: isMahasiswa,
    refetchInterval: 10_000,
    refetchOnWindowFocus: true,
  })
  const registrationsQuery = useQuery({
    queryKey: myStateRegistrationsKey,
    queryFn: listMyStateRegistrations,
    enabled: isMahasiswa,
  })
  const submitMutation = useMutation({
    mutationFn: submitStateSelection,
    onSuccess: (registrations) => {
      queryClient.setQueryData(myStateRegistrationsKey, registrations)
      void queryClient.invalidateQueries({ queryKey: stateSessionsKey })
      setSelectedIds([])
      setConfirmOpen(false)
      toast({ variant: 'success', title: t('state.successTitle'), description: t('state.successDescription') })
    },
    onError: (error) => {
      void queryClient.invalidateQueries({ queryKey: stateSessionsKey })
      toast({
        variant: 'error',
        title: t('state.errorTitle'),
        description: getErrorMessage(error, t('state.loadError')),
      })
    },
  })

  const sessions = useMemo(() => sessionsQuery.data ?? [], [sessionsQuery.data])
  const registrations = useMemo(() => registrationsQuery.data ?? [], [registrationsQuery.data])
  const registeredIds = new Set(registrations.map((registration) => registration.stateId))
  const registeredDates = new Set(registrations.map((registration) => jakartaDateKey(registration.scheduledAt)))
  const slotsLeft = Math.max(3 - registrations.length, 0)
  const selectedSessions = selectedIds
    .map((id) => sessions.find((session) => session.id === id))
    .filter((session): session is StateSession => Boolean(session))
  const selectedDates = new Set(selectedSessions.map((session) => jakartaDateKey(session.scheduledAt)))
  const selectionUnavailable = selectedSessions.some(
    (session) => session.quota !== null && session.registrationCount >= session.quota,
  )
  const groupedSessions = useMemo(() => {
    const groups = new Map<string, StateSession[]>()
    sessions.forEach((session) => {
      const key = jakartaDateKey(session.scheduledAt)
      groups.set(key, [...(groups.get(key) ?? []), session])
    })
    return [...groups.entries()].sort(([first], [second]) => first.localeCompare(second))
  }, [sessions])

  if (!isMahasiswa) return <Navigate to="/main" />

  const toggleSession = (session: StateSession) => {
    const date = jakartaDateKey(session.scheduledAt)
    setSelectedIds((current) => {
      if (current.includes(session.id)) return current.filter((id) => id !== session.id)
      const sameDayId = current.find((id) => {
        const selected = sessions.find((item) => item.id === id)
        return selected ? jakartaDateKey(selected.scheduledAt) === date : false
      })
      const withoutSameDay = sameDayId ? current.filter((id) => id !== sameDayId) : current
      if (withoutSameDay.length >= slotsLeft) return current
      return [...withoutSameDay, session.id]
    })
  }

  const loading = sessionsQuery.isLoading || registrationsQuery.isLoading
  const loadError = sessionsQuery.error ?? registrationsQuery.error

  return (
    <TicketPageShell activeItem="State">
      <main className="mx-auto w-full max-w-7xl px-4 pb-40 pt-24 sm:px-6 md:pt-32 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ffe69a]">{t('state.eyebrow')}</p>
        <h1 className="mt-3 font-['Libre_Baskerville',serif] text-3xl font-bold sm:text-5xl">{t('state.title')}</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-white/65 sm:text-base">{t('state.description')}</p>

        <CurrentSchedule registrations={registrations} />

        <section className="mt-10" aria-labelledby="available-state-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="available-state-title" className="font-['Libre_Baskerville',serif] text-2xl font-bold">
                {t('state.availableTitle')}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-white/60">{t('state.availableDescription')}</p>
            </div>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold">
              {t('state.choicesUsed', { count: registrations.length })}
            </span>
          </div>

          {loading ? (
            <div className="mt-8 flex items-center gap-3 text-white/65">
              <LoaderCircle className="size-5 animate-spin" />
              Loading STATE…
            </div>
          ) : null}
          {loadError ? (
            <div
              className="mt-6 rounded-2xl border border-red-300/20 bg-red-950/35 p-4 text-sm text-red-100"
              role="alert"
            >
              {t('state.loadError')}
            </div>
          ) : null}
          {!loading && !loadError && sessions.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-white/15 bg-white/5 p-6 text-sm text-white/60">
              {t('state.noSessions')}
            </div>
          ) : null}
          {slotsLeft === 0 ? (
            <div className="mt-6 rounded-2xl border border-emerald-300/20 bg-emerald-950/35 p-4 text-sm text-emerald-100">
              {t('state.complete')}
            </div>
          ) : null}

          <div className="mt-7 grid gap-9">
            {groupedSessions.map(([date, daySessions]) => (
              <section key={date} aria-labelledby={`state-day-${date}`}>
                <h3 id={`state-day-${date}`} className="flex items-center gap-2 text-lg font-bold">
                  <CalendarDays className="size-5 text-[#ffe69a]" />
                  {formatDate(daySessions[0].scheduledAt, locale)}
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {daySessions.map((session) => {
                    const sessionDate = jakartaDateKey(session.scheduledAt)
                    const selected = selectedIds.includes(session.id)
                    const registered = registeredIds.has(session.id)
                    let disabledReason: string | null = null
                    if (!registered && registeredDates.has(sessionDate)) disabledReason = t('state.dateUnavailable')
                    else if (!selected && selectedIds.length >= slotsLeft && !selectedDates.has(sessionDate))
                      disabledReason = t('state.selectionLimit')
                    return (
                      <SessionCard
                        key={session.id}
                        session={session}
                        selected={selected}
                        registered={registered}
                        disabledReason={disabledReason}
                        locale={locale}
                        onSelect={() => toggleSession(session)}
                      />
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </section>
      </main>

      {selectedIds.length > 0 ? (
        <div className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-[calc(100%-2rem)] max-w-xl items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#0a1024]/95 p-3 pl-4 shadow-2xl backdrop-blur-xl">
          <div>
            <p className="text-sm font-bold">{t('state.pendingChoices', { count: selectedIds.length })}</p>
            <p className={`mt-0.5 text-xs ${selectionUnavailable ? 'text-red-200' : 'text-white/55'}`}>
              {selectionUnavailable
                ? t('state.selectionUnavailable')
                : t('state.choicesUsed', { count: registrations.length + selectedIds.length })}
            </p>
          </div>
          <Button type="button" disabled={selectionUnavailable} onClick={() => setConfirmOpen(true)}>
            {t('state.review')}
          </Button>
        </div>
      ) : null}

      <ConfirmationDialog
        open={confirmOpen}
        sessions={selectedSessions}
        pending={submitMutation.isPending}
        onOpenChange={setConfirmOpen}
        onConfirm={() => submitMutation.mutate(selectedIds)}
      />
    </TicketPageShell>
  )
}
