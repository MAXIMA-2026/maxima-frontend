import type { ExternalTicket } from '@/api/tickets'

async function createTicketDownload(
  ticket: Pick<ExternalTicket, 'id' | 'name'>,
  qrDataUrl: string,
  variant: 'external' | 'mahasiswa' = 'external',
) {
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

export { createTicketDownload }
