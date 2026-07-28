import { Download, ScanLine } from 'lucide-react'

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

function TicketPass({
  ticket,
  qrDataUrl,
  onDownload,
  compact,
  variant = 'external',
}: TicketPassProps) {
  const isMahasiswa = variant === 'mahasiswa'
  return (
    <article
      className={`group relative mx-auto w-full shrink-0 overflow-hidden rounded-[1.8rem] border border-white/70 bg-[#fffaf0] text-[#26140d] shadow-[0_26px_80px_rgba(0,0,0,0.3)] ${
        compact ? 'max-w-88' : 'max-w-[24rem] md:w-92'
      }`}
      onClick={() => {
        if (window.matchMedia('(min-width: 768px)').matches) onDownload()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && window.matchMedia('(min-width: 768px)').matches) {
          onDownload()
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Download ticket ${shortTicketId(ticket.id)}`}
    >
      <div className="bg-[#a72d16] px-6 pb-6 pt-7 text-white">
        <div className="flex items-center justify-between">
          <p className="text-xs font-black uppercase tracking-[0.23em]">Maxima 2026</p>
          <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
            {isMahasiswa ? 'Mahasiswa' : 'External'}
          </span>
        </div>
        <h2 className="mt-8 font-['Libre_Baskerville',serif] text-3xl font-bold leading-tight">The ticket<br />to your night.</h2>
        <p className="mt-3 text-xs leading-5 text-white/65">One admission · Keep this QR ready at the entrance</p>
      </div>

      <div className="relative px-6 pb-7 pt-6">
        <div className="absolute -left-3 -top-3 size-6 rounded-full bg-[#102a38]" />
        <div className="absolute -right-3 -top-3 size-6 rounded-full bg-[#102a38]" />
        <div className="absolute inset-x-5 top-0 border-t-2 border-dashed border-[#6e4634]/20" />

        <div className="rounded-2xl border border-[#57301e]/10 bg-white p-4">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for ticket ${shortTicketId(ticket.id)}`}
              className="mx-auto aspect-square w-full max-w-58"
            />
          ) : (
            <div className="mx-auto grid aspect-square w-full max-w-58 place-items-center rounded-lg bg-[#f3ede3]">
              <ScanLine className="size-10 animate-pulse text-[#57301e]/30" />
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-[1fr_auto] gap-4 border-b border-[#57301e]/10 pb-5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#57301e]/45">Ticket holder</p>
            <p className="mt-1 truncate text-sm font-bold">{ticket.name}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#57301e]/45">Ticket no.</p>
            <p className="mt-1 text-sm font-bold">{shortTicketId(ticket.id)}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-[11px] font-semibold text-[#57301e]/55">
          <span>{isMahasiswa ? 'Claimed admission' : 'Paid admission'}</span>
          <span>{ticket.checkedInAt ? 'Already checked in' : 'Ready to scan'}</span>
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onDownload()
          }}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#28150e] text-sm font-bold text-white transition-[background-color,transform] duration-150 hover:bg-[#442216] active:scale-[0.97] md:hidden"
        >
          <Download className="size-4" />
          Download ticket
        </button>
        <p className="mt-5 hidden text-center text-[10px] uppercase tracking-[0.16em] text-[#57301e]/35 transition-colors group-hover:text-[#57301e]/60 md:block">Click ticket to download</p>
      </div>
    </article>
  )
}

export { TicketPass }
