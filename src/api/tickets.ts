import authenticated from '@/api/axios'

type TicketOrderStatus =
  | 'pending'
  | 'awaiting_payment'
  | 'paid'
  | 'failed'
  | 'expired'
  | 'cancelled'
  | 'refunded'

interface TicketOrder {
  id: string
  quantity: number
  unitPriceIdr: number
  grossAmountIdr: number
  referralCode: string | null
  status: TicketOrderStatus
  snapToken: string | null
  snapRedirectUrl: string | null
  transactionStatus: string | null
  expiresAt: string
  createdAt: string
}

interface ExternalTicket {
  id: string
  externalUserId: string
  ticketOrderId: string | null
  name: string
  email: string
  whatsapp: string
  paidAt: string | null
  checkedInAt: string | null
  createdAt: string
  qrPayload: string | null
}

interface InternalTicket {
  id: string
  mahasiswaUserId: string
  checkedInAt: string | null
  createdAt: string
  updatedAt: string
  qrPayload: string | null
  mahasiswaUser?: {
    id: string
    name: string
    email: string
  }
}

interface MyTicketsResponse {
  ticketInternal: InternalTicket[] | null
  ticketExternal: (ExternalTicket & { qrPayload: string | null })[] | null
}

interface TicketOrderListResponse {
  data: TicketOrder[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const createTicketOrder = async (
  quantity: number,
  referralCode?: string,
): Promise<TicketOrder> => {
  const { data } = await authenticated.post<TicketOrder>(
    '/tickets/external/orders',
    { quantity, referralCode },
  )
  return data
}

const cancelAndReplaceTicketOrder = async (
  orderId: string,
  quantity: number,
  referralCode?: string,
): Promise<TicketOrder> => {
  const { data } = await authenticated.post<TicketOrder>(
    `/tickets/external/orders/${orderId}/cancel-and-replace`,
    { quantity, referralCode },
  )
  return data
}

const getTicketOrder = async (id: string): Promise<TicketOrder> => {
  const { data } = await authenticated.get<TicketOrder>(
    `/tickets/external/orders/${id}`,
  )
  return data
}

const listTicketOrders = async (): Promise<TicketOrder[]> => {
  const { data } = await authenticated.get<TicketOrderListResponse>(
    '/tickets/external/orders?limit=20',
  )
  return data.data
}

const listMyTickets = async (): Promise<ExternalTicket[]> => {
  const { data } = await authenticated.get<MyTicketsResponse>(
    '/tickets/me',
  )
  return data.ticketExternal ?? []
}

const listMyInternalTickets = async (
  signal?: AbortSignal,
): Promise<InternalTicket[]> => {
  const { data } = await authenticated.get<MyTicketsResponse>(
    '/tickets/me',
    { signal },
  )

  return data.ticketInternal ?? []
}

const claimMyInternalTicket = async (): Promise<InternalTicket> => {
  const { data } = await authenticated.post<InternalTicket>(
    '/tickets/internal/claim',
  )
  return data
}

export {
  cancelAndReplaceTicketOrder,
  createTicketOrder,
  claimMyInternalTicket,
  getTicketOrder,
  listMyTickets,
  listMyInternalTickets,
  listTicketOrders,
}
export type { ExternalTicket, InternalTicket, TicketOrder, TicketOrderStatus }
