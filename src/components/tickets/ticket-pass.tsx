import { Download, ScanLine } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import ticketDesktop from '@/assets/ticketDesktop.svg'
import ticketMobile from '@/assets/ticketMobile.svg'
import { formatTicketHolderName } from '@/components/tickets/ticket-format'

interface TicketPassTicket {
  id: string
  name: string
  checkedInAt: string | null
}

interface TicketPassProps {
  ticket: TicketPassTicket
  qrDataUrl: string | undefined
  onDownload: () => void
  compact?: boolean
  variant?: 'external' | 'mahasiswa'
}

const shortTicketId = (id: string) => id.split('-')[0]?.toUpperCase() ?? id

function QrCode({
  qrDataUrl,
  ticketId,
  className,
}: {
  qrDataUrl: string | undefined
  ticketId: string
  className: string
}) {
  const { t } = useTranslation()

  return (
    <div className={`absolute grid place-items-center overflow-hidden bg-white ${className}`}>
      {qrDataUrl ? (
        <img
          src={qrDataUrl}
          alt={t('ticketPass.qrAlt', { id: shortTicketId(ticketId) })}
          className="size-full object-contain"
        />
      ) : (
        <ScanLine className="size-1/3 animate-pulse text-[#811500]/30" />
      )}
    </div>
  )
}

function MahasiswaBadge({ mobile = false }: { mobile?: boolean }) {
  const { t } = useTranslation()

  return (
    <span
      className={`absolute grid place-items-center rounded-full border border-[#f1f7b0] bg-[#8e2a16] font-bold uppercase leading-none text-[#f1f7b0] ${
        mobile
          ? 'left-[68.3%] top-[1.9%] h-[2.5%] w-[23.3%] text-[clamp(3px,1.6vw,6px)]'
          : 'left-[90.7%] top-[8.1%] h-[4.7%] w-[7%] text-[clamp(5px,0.62vw,9px)]'
      }`}
    >
      {t('ticketPass.badge')}
    </span>
  )
}

function TicketDetails({ ticket, mobile = false }: { ticket: TicketPassTicket; mobile?: boolean }) {
  const { t } = useTranslation()

  return (
    <div
      className={`absolute grid grid-cols-2 bg-[#811500] font-bold text-[#f1f7b0] ${
        mobile
          ? 'left-[3.2%] top-[35.1%] h-[4.7%] w-[93.6%] px-[1.5%]'
          : 'left-[77.7%] top-[74.2%] h-[10.5%] w-[20.2%] px-[0.6%]'
      }`}
    >
      <div className="min-w-0 self-center text-left">
        <p className={mobile ? 'text-[clamp(3px,1.1vw,5px)] leading-none' : 'text-[clamp(5px,0.7vw,10px)] leading-none'}>
          {t('ticketPass.holder')}
        </p>
        <p className={`truncate leading-none ${mobile ? 'mt-[0.8vw] text-[clamp(4px,1.6vw,7px)]' : 'mt-[0.35vw] text-[clamp(7px,1vw,15px)]'}`}>
          {formatTicketHolderName(ticket.name)}
        </p>
      </div>
      <div className="min-w-0 self-center text-right">
        <p className={mobile ? 'text-[clamp(3px,1.1vw,5px)] leading-none' : 'text-[clamp(5px,0.7vw,10px)] leading-none'}>
          {t('ticketPass.number')}
        </p>
        <p className={`truncate leading-none ${mobile ? 'mt-[0.8vw] text-[clamp(4px,1.6vw,7px)]' : 'mt-[0.35vw] text-[clamp(7px,1vw,15px)]'}`}>
          {shortTicketId(ticket.id)}
        </p>
      </div>
    </div>
  )
}

function TicketPass({
  ticket,
  qrDataUrl,
  onDownload,
  variant = 'external',
}: TicketPassProps) {
  const { t } = useTranslation()
  const isMahasiswa = variant === 'mahasiswa'

  return (
    <article className="mx-auto w-full" aria-label={t('ticketPass.article', { id: shortTicketId(ticket.id) })}>
      <div className="relative mx-auto hidden aspect-1190/411 w-full max-w-297.5 md:block">
        <img src={ticketDesktop} alt={t('ticketPass.imageAlt')} className="size-full" />
        <QrCode
          qrDataUrl={qrDataUrl}
          ticketId={ticket.id}
          className="left-[80%] top-[15.5%] aspect-square w-[16.7%]"
        />
        <TicketDetails ticket={ticket} />
        {isMahasiswa && <MahasiswaBadge />}
        <button
          type="button"
          onClick={onDownload}
          className="absolute left-[80%] top-[88%] h-[6.5%] w-[16.7%] cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1f7b0]"
        >
          <span className="sr-only">{t('ticketPass.download', { id: shortTicketId(ticket.id) })}</span>
        </button>
      </div>

      <div className="mx-auto w-[55vw] min-w-47.5 max-w-55 md:hidden">
        <div className="relative aspect-220/494 w-full">
          <img src={ticketMobile} alt={t('ticketPass.imageAlt')} className="size-full" />
          <QrCode
            qrDataUrl={qrDataUrl}
            ticketId={ticket.id}
            className="left-[16.8%] top-[6.5%] aspect-square w-[66.4%]"
          />
          <TicketDetails ticket={ticket} mobile />
          {isMahasiswa && <MahasiswaBadge mobile />}
        </div>
        <button
          type="button"
          onClick={onDownload}
          className="mx-auto mt-3 inline-flex min-h-8 w-full items-center justify-center gap-1.5 rounded-md border border-[#f1f7b0] bg-[#8e2a16] px-3 text-[9px] font-bold uppercase text-[#f1f7b0] transition-colors hover:bg-[#a72d16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1f7b0] active:bg-[#711200]"
        >
          <Download className="size-3" aria-hidden="true" />
          {t('ticketPass.clickDownload')}
        </button>
      </div>
    </article>
  )
}

export { TicketPass }
