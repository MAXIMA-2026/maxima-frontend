const TICKET_HOLDER_NAME_MAX_LENGTH = 22

const formatTicketHolderName = (name: string): string => {
  const normalizedName = name.trim().replace(/\s+/g, ' ')

  if (normalizedName.length <= TICKET_HOLDER_NAME_MAX_LENGTH) {
    return normalizedName
  }

  return normalizedName.split(' ').slice(0, 2).join(' ')
}

export { formatTicketHolderName }
