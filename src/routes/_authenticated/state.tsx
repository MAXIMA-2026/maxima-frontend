import { useEffect, useMemo, useState } from 'react'
import { isAxiosError } from 'axios'
import QRCode from 'qrcode'
import { Navigate, createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, ChevronRight, Clock3, LoaderCircle, MapPin, Users, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import boardState from '@/assets/boardState.svg'
import cardBg from '@/assets/cardBg.svg'
import decorLeft from '@/assets/decorLeft.svg'
import decorRight from '@/assets/decorRight.svg'
import registeredStatesMobileBg from '@/assets/registered-states-mobile-bg.png'
import stateTitle from '@/assets/stateTitle.svg'
import { listMyStateRegistrations, listStateSessions, submitStateSelection, type StateRegistration, type StateSession } from '@/api/state'
import { StatePageShell } from '@/components/state/state-page-shell'
import { LoadingScreen } from '@/components/loading-screen'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import { toast } from '@/components/ui/toaster'
import { useAuth } from '@/contexts/AuthContext'
import { assetUrl } from '@/lib/assets'

const sessionsKey = ['state', 'sessions'] as const
const registrationsKey = ['state', 'registrations', 'me'] as const
const stateDays = ['2026-08-31', '2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04', '2026-09-07', '2026-09-08', '2026-09-09']
const chooseStateBoard = assetUrl('state/chooseStateBoard.svg')
const papanState = assetUrl('state/papanState.svg')
const leftArrow = assetUrl('state/leftArrow.svg')
const rightArrow = assetUrl('state/rightArrow.svg')

export const Route = createFileRoute('/_authenticated/state')({ component: StatePage })

function jakartaKey(value: string) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(value))
  const get = (type: 'year' | 'month' | 'day') => parts.find((part) => part.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

const displayDate = (value: string, locale: string) => new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value))
const displayDay = (value: string, locale: string) => new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T12:00:00+07:00`))
const displayTime = (value: string, locale: string) => new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }).format(new Date(value))
const apiError = (error: unknown, fallback: string) => isAxiosError(error) && typeof error.response?.data?.message === 'string' ? error.response.data.message : fallback

function StateLogo({ url, name, size = 'size-18' }: { url: string | null; name: string; size?: string }) {
  return url ? <img src={url} alt={`${name} logo`} className={`${size} rounded-full border-2 border-[#5d351c] bg-[#fff9df] object-contain p-1`} /> : <div aria-hidden="true" className={`grid ${size} place-items-center rounded-full border-2 border-[#5d351c] bg-[#d9c7a5] font-['Libre_Baskerville',serif] text-lg text-[#765333]`}>{name.slice(0, 1)}</div>
}

function AttendanceQr({ registration }: { registration: StateRegistration }) {
  const [now, setNow] = useState(0)
  const [qr, setQr] = useState<string>()
  const isActive = now >= new Date(registration.scheduledAt).getTime() - 1_800_000 && now <= new Date(registration.endsAt).getTime() + 900_000
  useEffect(() => { const tick = () => setNow(Date.now()); const timer = window.setInterval(tick, 30_000); window.queueMicrotask(tick); return () => clearInterval(timer) }, [])
  useEffect(() => { if (isActive && registration.qrPayload) void QRCode.toDataURL(registration.qrPayload, { margin: 1, width: 220 }).then(setQr) }, [isActive, registration.qrPayload])
  return <section className="flex h-full flex-col rounded-2xl border border-[#8a561d]/35 bg-[#f3dfaa]/70 p-5 text-center shadow-inner">
    <p className="text-sm font-bold tracking-wide text-[#402114]">Your QR Code</p>
    <div className="mt-4 grid min-h-48 flex-1 place-items-center rounded-xl bg-[#fffdf4] p-3">
      {isActive && qr ? <img src={qr} alt={`Attendance QR for ${registration.stateName}`} className="size-44 max-w-full rounded-md object-contain" /> : <p className="max-w-52 text-sm font-medium leading-6 text-[#60412c]">Your attendance QR will appear 30 minutes before this STATE starts.</p>}
    </div>
    <p className="mt-4 text-sm font-semibold leading-5 text-[#402114]">Show it to the LO for attendance.<br />Do not share it.</p>
  </section>
}

function DetailDialog({ session, registration, selectionBlocked, open, pending, onOpenChange, onPick }: { session: StateSession | null; registration?: StateRegistration; selectionBlocked: boolean; open: boolean; pending: boolean; onOpenChange: (value: boolean) => void; onPick: () => void }) {
  const { i18n } = useTranslation()
  const locale = i18n.language === 'id' ? 'id-ID' : 'en-US'
  if (!session) return null
  const full = session.quota !== null && session.registrationCount >= session.quota
  const notice = full
    ? 'This STATE is full, so it cannot be selected.'
    : selectionBlocked
      ? 'You already picked a STATE on this day, so you cannot choose another one.'
      : null

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent showCloseButton={false} className="max-h-[calc(100svh-2rem)] overflow-y-auto border-[#8a561d] bg-[#fff9df] p-0 text-[#402114] sm:max-w-5xl">
      <DialogClose asChild>
        <PressableGradientButton size="sm" className="absolute right-3 top-3 z-10 size-8! rounded-full! px-0!" aria-label="Close dialog">
          <X className="size-4" />
        </PressableGradientButton>
      </DialogClose>
      <div className="grid md:grid-cols-[minmax(0,1.2fr)_minmax(290px,.8fr)]">
        <div className="min-w-0 p-5 sm:p-7 md:p-8">
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_15rem] md:items-stretch">
            <div className="min-w-0">
              <div className="flex items-start gap-3">
                <StateLogo url={session.logoUrl} name={session.namaOrganisasi} size="size-14 shrink-0" />
                <DialogHeader className="min-w-0 gap-1 text-left">
                  <DialogDescription className="pr-8 text-xs font-semibold uppercase tracking-[0.16em] text-[#8d5d35]">{session.namaOrganisasi}</DialogDescription>
                  <DialogTitle className="pr-8 font-['Libre_Baskerville',serif] text-2xl font-bold leading-tight sm:text-3xl">{session.stateName}</DialogTitle>
                </DialogHeader>
              </div>
              <dl className="mt-5 grid gap-2.5 text-sm font-medium leading-5 text-[#53301d]">
                <div className="flex items-start gap-2.5"><CalendarDays className="mt-0.5 size-4 shrink-0 text-[#9f5d1d]" /><dd>{displayDay(jakartaKey(session.scheduledAt), locale)}</dd></div>
                <div className="flex items-start gap-2.5"><Clock3 className="mt-0.5 size-4 shrink-0 text-[#9f5d1d]" /><dd>{displayTime(session.scheduledAt, locale)}–{displayTime(session.endsAt, locale)} WIB</dd></div>
                <div className="flex items-start gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-[#9f5d1d]" /><dd>{session.location}</dd></div>
              </dl>
            </div>
            {session.imageUrl && <img src={session.imageUrl} alt={`Poster for ${session.stateName}`} decoding="async" className="aspect-video h-auto w-full rounded-xl border border-[#8a561d]/20 bg-[#f3dfaa]/45 object-cover md:self-center" />}
          </div>

          <div className="mt-7 border-t border-[#8a561d]/20 pt-5 text-[15px] leading-6 text-[#53301d]">
            <h2 className="font-['Libre_Baskerville',serif] text-lg font-bold text-[#402114]">Description</h2>
            <p className="mt-2 text-sm leading-6 sm:text-[15px]">{session.description || 'More information about this STATE will be shared by the organization.'}</p>
          </div>

          {notice && <p className="mt-5 rounded-xl border border-[#8a561d]/30 bg-[#f3dfaa] px-4 py-3 text-sm font-semibold leading-5">{notice}</p>}
          <DialogFooter className="mt-6 sm:justify-start">
            {registration || notice ? <PressableGradientButton size="sm" onClick={() => onOpenChange(false)} className="h-10! w-auto! px-5! text-sm!">Close</PressableGradientButton> : <PressableGradientButton size="sm" disabled={pending} onClick={onPick} className="h-10! w-auto! px-5! text-sm!">Confirm this STATE</PressableGradientButton>}
          </DialogFooter>
        </div>

        <aside className="border-t border-[#8a561d]/25 bg-[#e8d8b1]/75 p-5 sm:p-6 md:border-l md:border-t-0 md:p-7">
          {registration ? <AttendanceQr registration={registration} /> : <div className="flex h-full min-h-58 flex-col justify-center rounded-2xl border border-[#8a561d]/25 bg-[#fff5d6] p-6 text-center"><p className="font-['Libre_Baskerville',serif] text-xl font-bold">STATE details</p><p className="mt-3 text-sm leading-6 text-[#60412c]">Choose this session to reserve your place. Your attendance QR code will be available here on the event day.</p></div>}
        </aside>
      </div>
    </DialogContent>
  </Dialog>
}

function ConfirmationDialog({ session, open, pending, onOpenChange, onConfirm }: { session: StateSession | null; open: boolean; pending: boolean; onOpenChange: (value: boolean) => void; onConfirm: () => void }) {
  if (!session) return null
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="border-[#8a561d] bg-[#fff9df] text-[#402114]"><DialogHeader><DialogTitle>Are you sure?</DialogTitle><DialogDescription className="leading-6 text-[#6f4930]">You are about to choose <strong>{session.stateName}</strong>. This choice cannot be changed after confirmation.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" disabled={pending} onClick={() => onOpenChange(false)}>Cancel</Button><Button disabled={pending} onClick={onConfirm} className="bg-[#8d2409] text-white hover:bg-[#6f1c07]">{pending && <LoaderCircle className="size-4 animate-spin" />}{pending ? 'Saving…' : 'Yes, choose this STATE'}</Button></DialogFooter></DialogContent></Dialog>
}

function PaperCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const isSelectorCard = className.includes('state-selector-card')
  const isRegisteredCard = className.includes('registered-state-card')

  return <article className={`relative text-center text-[#402114] ${isSelectorCard ? 'h-28 min-h-0 max-w-full overflow-hidden rounded-[1.4rem] border-4 border-[#81742a] bg-[#fff3c8] p-2 shadow-[inset_0_0_0_2px_#fff9df,0_5px_0_rgba(31,14,6,.55)] md:h-auto md:min-h-50 md:p-4' : isRegisteredCard ? 'h-28 min-h-0 max-w-full self-center overflow-hidden rounded-[1.4rem] border-4 border-[#81742a] bg-[#fff3c8] p-2 shadow-[inset_0_0_0_2px_#fff9df,0_5px_0_rgba(31,14,6,.55)] md:h-auto md:aspect-[337/283] md:border-0 md:bg-transparent md:p-[9%] md:shadow-none' : 'min-h-50 p-3 md:min-h-65 md:p-5'} ${className}`}>
    {!isSelectorCard && <img src={cardBg} alt="" aria-hidden="true" className={`absolute inset-0 size-full object-fill ${isRegisteredCard ? 'hidden md:block' : ''}`} />}
    <div className="relative h-full">
      <div className={`relative z-10 flex h-full flex-col items-center ${isSelectorCard ? 'min-w-0 max-w-full flex-row justify-start gap-2 overflow-x-hidden md:flex-col md:items-center md:justify-center' : isRegisteredCard ? 'min-w-0 max-w-full flex-row justify-center gap-3 text-left md:flex-col md:gap-0 md:text-center' : 'justify-center'}`}>
        {children}
      </div>
    </div>
  </article>
}

function StateSelectionBoard({ sessions, registrations, locale, onCheck }: { sessions: StateSession[]; registrations: StateRegistration[]; locale: string; onCheck: (session: StateSession, selectionBlocked: boolean) => void }) {
  const [activeDay, setActiveDay] = useState(0)
  const registrationByState = new Map(registrations.map((registration) => [registration.stateId, registration]))
  const selectedDates = new Set(registrations.map((registration) => jakartaKey(registration.scheduledAt)))
  const sessionsByDate = useMemo(() => new Map(stateDays.map((key) => [key, sessions.filter((session) => jakartaKey(session.scheduledAt) === key)])), [sessions])
  const activeDate = stateDays[activeDay]
  const activeSessions = sessionsByDate.get(activeDate) ?? []

  const mobileDayIndexes = [activeDay - 1, activeDay, activeDay + 1]

  return <div className="flex size-full flex-col">
      <div className="mt-4 hidden shrink-0 overflow-x-auto pb-2 [scrollbar-width:none] md:block">
        <div role="tablist" aria-label="STATE schedule days" className="mx-auto flex w-max min-w-full justify-center gap-2 px-2">
          {stateDays.map((value, index) => <button key={value} type="button" role="tab" aria-selected={activeDay === index} onClick={() => setActiveDay(index)} className={`shrink-0 cursor-pointer rounded-b-xl rounded-t-md border-2 px-3 py-2 text-[clamp(.8rem,1.55vw,1.4rem)] font-bold transition-[transform,background-color,color] duration-150 active:scale-[.97] ${activeDay === index ? 'border-[#c4822a] bg-[#b56417] text-white shadow-[0_5px_0_#592b0d]' : 'border-[#3f210d] bg-[#5d300d] text-[#dcc8a3] shadow-[0_4px_0_#2e1408]'}`}>Day {index + 1}</button>)}
        </div>
      </div>
      <div className="mt-12 flex shrink-0 items-center justify-center gap-1 md:hidden"><button type="button" aria-label="Previous day" disabled={activeDay === 0} onClick={() => setActiveDay((value) => Math.max(value - 1, 0))} className="grid size-8 shrink-0 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-35"><img src={leftArrow} alt="" aria-hidden="true" className="size-7 object-contain" /></button>{mobileDayIndexes.map((dayIndex, slot) => dayIndex >= 0 && dayIndex < stateDays.length ? <button key={stateDays[dayIndex]} type="button" aria-label={`Select day ${dayIndex + 1}`} aria-selected={dayIndex === activeDay} onClick={() => setActiveDay(dayIndex)} className={`rounded-[.75rem] border-2 px-3 py-1.5 text-sm font-bold shadow-[0_4px_0_#592b0d] ${dayIndex === activeDay ? 'border-[#c4822a] bg-[#a65b19] text-white' : 'border-[#3f210d] bg-[#5d300d] text-[#dcc8a3]'}`}>Day {dayIndex + 1}</button> : <span key={`empty-day-${slot}`} className="w-[58px]" aria-hidden="true" />)}<button type="button" aria-label="Next day" disabled={activeDay === stateDays.length - 1} onClick={() => setActiveDay((value) => Math.min(value + 1, stateDays.length - 1))} className="grid size-8 shrink-0 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-35"><img src={rightArrow} alt="" aria-hidden="true" className="size-7 object-contain" /></button></div>
      <div className="mt-2 flex shrink-0 items-center justify-center gap-2 py-2 text-center text-[#fff3c3] md:mt-4 md:py-4"><img src={decorLeft} alt="" aria-hidden="true" className="h-auto min-w-0 flex-1 object-fill brightness-0 invert" /><p className="shrink-0 font-['Libre_Baskerville',serif] text-[clamp(.85rem,2.4vw,2rem)] font-bold">{displayDay(activeDate, locale)}</p><img src={decorRight} alt="" aria-hidden="true" className="h-auto min-w-0 flex-1 object-fill brightness-0 invert" /></div>
      <div className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-0 pb-3 pt-1 [scrollbar-color:#9c6223_transparent] [scrollbar-width:thin] md:mt-4 md:overflow-x-hidden md:overflow-y-auto md:px-2">
        {activeSessions.length ? <div className="mx-auto grid max-w-300 gap-2 md:w-full md:max-w-full md:grid-cols-3 md:gap-6">
          {activeSessions.map((session) => {
            const registered = registrationByState.has(session.id)
            const full = session.quota !== null && session.registrationCount >= session.quota
            const unavailable = !registered && (registrations.length >= 3 || selectedDates.has(jakartaKey(session.scheduledAt)))
            return <PaperCard 
              key={session.id} className="state-selector-card w-full max-w-full flex-row rounded-[.7rem] border-[3px] text-center md:flex-col md:gap-0 md:rounded-[1.4rem] md:text-center">
                <StateLogo url={session.logoUrl} name={session.stateName} size="size-10 shrink-0 sm:size-11 md:size-12" />
                <div className="min-w-0 shrink pr-3 text-left md:w-full md:flex-none md:pr-0 md:text-center">
                  <h3 className="truncate font-['Libre_Baskerville',serif] text-sm font-bold md:mt-2 md:text-xl">{session.stateName}</h3>
                  <p className="truncate text-[10px] font-medium leading-tight md:mt-1 md:text-md">{displayDate(session.scheduledAt, locale)}</p>
                  <p className="truncate text-[10px] font-medium leading-tight md:mt-1 md:text-md">{displayTime(session.scheduledAt, locale)}–{displayTime(session.endsAt, locale)} WIB</p>
                  <p className="hidden truncate text-[10px] font-medium leading-tight md:mt-1 md:block md:text-md">{session.location}</p>
                  <p className="hidden truncate text-[10px] font-medium leading-tight md:mt-1 md:block md:text-md">{session.namaOrganisasi}</p>
                </div>
                <div className="shrink-0 md:mt-auto md:w-full md:pt-4">{!registered && session.quota !== null && <p className="mb-1 hidden items-center justify-center gap-1 text-lg font-bold leading-tight text-[#73513a] md:flex"><Users className="size-5" />{Math.max(session.quota - session.registrationCount, 0)} slots left</p>}<Button size="sm" onClick={() => onCheck(session, unavailable)} className="hidden h-8 whitespace-nowrap bg-[#9f2709] px-2 text-[10px] font-bold text-white shadow-[0_3px_0_#5b1b0c] hover:bg-[#7f1f07] md:inline-flex md:h-9 md:px-5 md:text-xs md:shadow-[0_4px_0_#5b1b0c]">{registered ? 'Check this STATE' : full || unavailable ? 'View details' : 'Check this STATE'}</Button></div>
                <span aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1/2 z-20 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-[#8d2409] text-white shadow-[0_2px_0_#5b1b0c] md:hidden"><ChevronRight className="size-3" /></span>
                <button type="button" aria-label={`View ${session.stateName} details`} onClick={() => onCheck(session, unavailable)} className="absolute inset-0 z-10 cursor-pointer rounded-[.7rem] active:bg-[#8a561d]/10 md:hidden" />
              </PaperCard>
          })}
        </div> : <p className="grid h-full place-items-center text-center text-sm text-[#fff3c3]">No STATE sessions are available for this day.</p>}
      </div>
  </div>
}

function StatePage() {
  const { user } = useAuth()
  const { i18n, t } = useTranslation()
  const client = useQueryClient()
  const locale = i18n.language === 'id' ? 'id-ID' : 'en-US'
  const [focused, setFocused] = useState<StateSession | null>(null)
  const [selectionBlocked, setSelectionBlocked] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const sessionsQuery = useQuery({ queryKey: sessionsKey, queryFn: listStateSessions, enabled: user?.role === 'mahasiswa', refetchInterval: 10_000, refetchOnWindowFocus: true })
  const registrationsQuery = useQuery({ queryKey: registrationsKey, queryFn: listMyStateRegistrations, enabled: user?.role === 'mahasiswa' })
  const choose = useMutation({ mutationFn: (id: number) => submitStateSelection([id]), onSuccess: (registrations) => { client.setQueryData(registrationsKey, registrations); void client.invalidateQueries({ queryKey: sessionsKey }); setConfirmOpen(false); setDetailsOpen(false); toast({ variant: 'success', title: t('state.successTitle'), description: t('state.successDescription') }) }, onError: (error) => { void client.invalidateQueries({ queryKey: sessionsKey }); toast({ variant: 'error', title: t('state.errorTitle'), description: apiError(error, t('state.loadError')) }) } })
  const sessions = useMemo(() => sessionsQuery.data ?? [], [sessionsQuery.data])
  const registrations = registrationsQuery.data ?? []
  if (user?.role !== 'mahasiswa') return <Navigate to="/main" replace />
  const isInitialLoading = sessionsQuery.isLoading || registrationsQuery.isLoading
  const loadingProgress = (sessionsQuery.isSuccess ? 50 : 0) + (registrationsQuery.isSuccess ? 50 : 0)
  if (isInitialLoading) return <StatePageShell><LoadingScreen progress={loadingProgress} /></StatePageShell>
  const registration = focused ? registrations.find((item) => item.stateId === focused.id) : undefined
  const orderedRegistrations = [...registrations].sort((first, second) => +new Date(first.scheduledAt) - +new Date(second.scheduledAt))
  return <StatePageShell>
    <main className="mx-auto w-full max-w-360 px-0 pb-10 pt-22 md:px-[6vw] md:pt-28">
      <img src={stateTitle} alt="STATE — Student Activities Experience" className="mx-auto w-[min(66vw,350px)] drop-shadow-[0_4px_4px_rgba(77,31,7,.35)] md:w-[min(27vw,385px)]" />

      <section className="relative mx-auto mt-3 w-[min(94vw,470px)] aspect-[357/636] md:mt-5 md:w-full md:max-w-297 md:aspect-[1188/574]" aria-labelledby="registered-states-title">
        <img src={registeredStatesMobileBg} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-fill md:hidden" />
        <img src={boardState} alt="" aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 hidden w-[207%] -translate-x-1/2 -translate-y-1/2 rotate-90 md:block md:w-full md:rotate-0" />
        <div className="relative flex size-full flex-col px-[10%] pb-[8%] pt-[10%] md:px-[7%] md:pb-[9%] md:pt-[6%]">
          <div className="flex shrink-0 items-center justify-center gap-[2.5%] text-center">
            <img src={decorLeft} alt="" aria-hidden="true" className="h-auto w-[22%] max-w-38" />
            <div className="shrink-0">
              <h1 id="registered-states-title" className="font-['Libre_Baskerville',serif] text-[clamp(1rem,3.55vw,1.7rem)] font-bold leading-tight text-[#534405]">Registered States</h1>
              <p className="mt-[2px] text-[clamp(.55rem,1.45vw,.78rem)] leading-tight text-[#534405]">Choose a state of your own interest</p>
            </div>
            <img src={decorRight} alt="" aria-hidden="true" className="h-auto w-[22%] max-w-38" />
          </div>

          <div className="mt-[6%] grid min-h-0 min-w-0 flex-1 grid-rows-3 -gap-[10%] md:mt-[4%] md:grid-cols-3 md:grid-rows-1 md:-gap-[3.25%] md:px-[4%]">
            {[0, 1, 2].map((slot) => {
              const item = orderedRegistrations[slot]

              return <PaperCard key={item?.id ?? slot} className="registered-state-card min-w-0 w-full max-w-full overflow-hidden">
                {item ? <>
                  <StateLogo url={item.logoUrl} name={item.stateName} size="size-16 shrink-0 md:size-15" />
                  <div className="min-w-0 flex-1 pr-5 md:flex-none md:pr-0">
                    <h2 className="truncate font-['Libre_Baskerville',serif] text-[clamp(.9rem,3.8vw,1.15rem)] font-bold leading-tight md:mt-2 md:text-[clamp(.85rem,1.35vw,1.25rem)]">{item.stateName}</h2>
                    <p className="mt-1 truncate text-[clamp(.65rem,2.7vw,.82rem)] leading-tight md:text-[clamp(.5rem,.82vw,.75rem)]">{displayDate(item.scheduledAt, locale)}</p>
                    <p className="mt-1 truncate text-[clamp(.65rem,2.7vw,.82rem)] leading-tight md:text-[clamp(.5rem,.82vw,.75rem)]">{displayTime(item.scheduledAt, locale)}–{displayTime(item.endsAt, locale)} WIB</p>
                  </div>
                  <Button size="sm" onClick={() => { const session = sessions.find((value) => value.id === item.stateId); if (session) { setSelectionBlocked(false); setFocused(session); setDetailsOpen(true) } }} className="hidden h-8 shrink-0 bg-[#8d2409] px-4 text-[10px] text-white shadow-[0_3px_0_#5b1b0c] hover:bg-[#6f1c07] md:inline-flex md:mt-2 md:h-6 md:px-5 md:text-[9px]">More info</Button>
                  <span aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1/2 z-20 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-[#8d2409] text-white shadow-[0_2px_0_#5b1b0c] md:hidden"><ChevronRight className="size-3" /></span>
                  <button type="button" aria-label={`View ${item.stateName} details`} onClick={() => { const session = sessions.find((value) => value.id === item.stateId); if (session) { setSelectionBlocked(false); setFocused(session); setDetailsOpen(true) } }} className="absolute inset-0 z-10 cursor-pointer rounded-[.7rem] active:bg-[#8a561d]/10 md:hidden" />
                </> : <>
                  <div className="grid size-16 shrink-0 place-items-center rounded-full bg-[#d7c481] text-xl text-[#8b7b51] md:size-15">?</div>
                  <div className="min-w-0 flex-1 md:flex-none"><h2 className="font-['Libre_Baskerville',serif] text-sm font-bold md:mt-3">Empty slot</h2><p className="mt-1 text-[10px] leading-3">Scroll down to choose a STATE.</p></div>
                </>}
              </PaperCard>
            })}
          </div>
        </div>
      </section>

      <section className="mt-36 md:mt-64" aria-labelledby="choose-state-title">
        <div className="relative mx-auto w-[75dvw] max-w-278 aspect-[1112/224] md:w-[50dvw]">
        <img src={chooseStateBoard} alt="" aria-hidden="true" className="absolute inset-0 size-full" />
        <div className="relative grid size-full place-content-center px-6 text-center text-white">
          <h2 id="choose-state-title" className="font-['Libre_Baskerville',serif] text-[clamp(1.25rem,4vw,3rem)] font-bold">Choose your state</h2>
          <h3 className="mt-1 text-[clamp(.7rem,1.4vw,1rem)] font-medium">You can only pick 1 per day</h3>
        </div>
        </div>
        <div className="relative mx-auto -mt-4 md:-mt-8 w-full max-w-357 overflow-hidden aspect-[854/1429] md:aspect-[1429/854]">
          <img src={papanState} alt="" aria-hidden="true" className="absolute left-1/2 top-1/2 w-[167.33%] max-w-none -translate-x-1/2 -translate-y-1/2 rotate-90 md:inset-0 md:w-full md:translate-x-0 md:translate-y-0 md:rotate-0" />
          <div className="relative size-full pt-[4.5%] pr-[12%] pb-[12%] pl-[12%] md:pr-[8%] md:pb-[8%] md:pl-[8%]">
            {sessionsQuery.isLoading || registrationsQuery.isLoading ? <div className="grid size-full place-items-center text-[#fff3c3]"><LoaderCircle className="size-7 animate-spin" /></div> : sessionsQuery.error || registrationsQuery.error ? <p className="grid size-full place-items-center text-center text-sm text-red-200">{t('state.loadError')}</p> : <StateSelectionBoard sessions={sessions} registrations={registrations} locale={locale} onCheck={(session, blocked) => { setSelectionBlocked(blocked); setFocused(session); setDetailsOpen(true) }} />}
          </div>
        </div>
      </section>
    </main>
    <DetailDialog session={focused} registration={registration} selectionBlocked={selectionBlocked} open={detailsOpen} pending={choose.isPending} onOpenChange={setDetailsOpen} onPick={() => setConfirmOpen(true)} />
    <ConfirmationDialog session={focused} open={confirmOpen} pending={choose.isPending} onOpenChange={setConfirmOpen} onConfirm={() => focused && choose.mutate(focused.id)} />
  </StatePageShell>
}
