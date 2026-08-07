import type { ExternalTicket } from '@/api/tickets'
import ticketDesktop from '@/assets/ticketDesktop.svg'
import ticketMobile from '@/assets/ticketMobile.svg'
import { formatTicketHolderName } from '@/components/tickets/ticket-format'
import i18n from '@/i18n'

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not render ticket image.'))
    image.src = src
  })

async function createTicketDownload(
  ticket: Pick<ExternalTicket, 'id' | 'name'>,
  qrDataUrl: string,
  variant: 'external' | 'mahasiswa' = 'external',
) {
  const useMobileTemplate = window.matchMedia('(max-width: 767px)').matches
  const width = useMobileTemplate ? 220 : 1190
  const height = useMobileTemplate ? 494 : 411
  const scale = 3
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = height * scale
  const context = canvas.getContext('2d')
  if (!context) return
  context.scale(scale, scale)

  const [templateImage, qrImage] = await Promise.all([
    loadImage(useMobileTemplate ? ticketMobile : ticketDesktop),
    loadImage(qrDataUrl),
  ])
  context.drawImage(templateImage, 0, 0, width, height)

  if (useMobileTemplate) {
    context.fillStyle = '#ffffff'
    context.fillRect(37, 32, 146, 146)
    context.drawImage(qrImage, 37, 32, 146, 146)
  } else {
    context.fillStyle = '#ffffff'
    context.fillRect(952, 64, 199, 199)
    context.drawImage(qrImage, 952, 64, 199, 199)
  }

  const ticketNumber = ticket.id.split('-')[0]?.toUpperCase() ?? ticket.id
  const ticketHolderName = formatTicketHolderName(ticket.name)
  context.fillStyle = '#811500'
  if (useMobileTemplate) {
    context.fillRect(7, 173, 206, 24)
    context.fillStyle = '#f1f7b0'
    context.textBaseline = 'top'
    context.textAlign = 'left'
    context.font = '700 4px Arial'
    context.fillText(i18n.t('ticketPass.holder'), 10, 177)
    context.fillText(i18n.t('ticketPass.number'), 151, 177)
    context.font = '700 6px Arial'
    context.fillText(ticketHolderName, 10, 184)
    context.fillText(ticketNumber, 151, 184)
  } else {
    context.fillRect(925, 305, 240, 43)
    context.fillStyle = '#f1f7b0'
    context.textBaseline = 'top'
    context.textAlign = 'left'
    context.font = '700 8px Arial'
    context.fillText(i18n.t('ticketPass.holder'), 931, 313)
    context.fillText(i18n.t('ticketPass.number'), 1103, 313)
    context.font = '700 12px Arial'
    context.fillText(ticketHolderName, 931, 327)
    context.fillText(ticketNumber, 1103, 327)
  }

  if (variant === 'mahasiswa') {
    const badge = useMobileTemplate
      ? { x: 150, y: 9, width: 52, height: 13, font: 4.5 }
      : { x: 1079, y: 33, width: 84, height: 20, font: 7 }
    context.fillStyle = '#8e2a16'
    context.beginPath()
    context.roundRect(badge.x, badge.y, badge.width, badge.height, badge.height / 2)
    context.fill()
    context.strokeStyle = '#f1f7b0'
    context.lineWidth = useMobileTemplate ? 0.8 : 1
    context.stroke()
    context.fillStyle = '#f1f7b0'
    context.font = `700 ${badge.font}px Arial`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText(i18n.t('ticketPass.badge').toUpperCase(), badge.x + badge.width / 2, badge.y + badge.height / 2)
  }

  const anchor = document.createElement('a')
  anchor.href = canvas.toDataURL('image/png')
  anchor.download = `maxima-ticket-${ticket.id.split('-')[0]}.png`
  anchor.click()
}

export { createTicketDownload }
