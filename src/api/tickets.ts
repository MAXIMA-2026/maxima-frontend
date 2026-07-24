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
  const { data } = await authenticated.get<ExternalTicket[]>(
    '/tickets/external/me',
  )
  return data
}

export {
  cancelAndReplaceTicketOrder,
  createTicketOrder,
  getTicketOrder,
  listMyTickets,
  listTicketOrders,
}
export type { ExternalTicket, TicketOrder, TicketOrderStatus }
