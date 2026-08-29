import authenticated from '@/api/axios'

export interface StateSession {
  id: number
  organisationId: number
  namaOrganisasi: string
  stateName: string
  logoUrl: string | null
  imageUrl: string | null
  description: string | null
  groupLink: string | null
  dresscode: string | null
  quota: number | null
  registrationCount: number
  scheduledAt: string
  endsAt: string
  location: string
}

export interface StateRegistration {
  id: string
  stateId: number
  stateName: string
  organisationId: number
  namaOrganisasi: string
  scheduledAt: string
  endsAt: string
  location: string
  logoUrl: string | null
  qrPayload?: string
  stateChangeUsed: boolean
}

export async function listStateSessions(): Promise<StateSession[]> {
  const { data } = await authenticated.get<StateSession[]>('/states')
  return data
}

export async function listMyStateRegistrations(): Promise<StateRegistration[]> {
  const { data } = await authenticated.get<StateRegistration[]>('/stateregistrations/me')
  return data
}

export async function submitStateSelection(stateIds: number[]): Promise<StateRegistration[]> {
  const { data } = await authenticated.post<StateRegistration[]>('/stateregistrations/selection', {
    stateIds,
  })
  return data
}

export async function changeMyStateRegistration(id: string): Promise<StateRegistration[]> {
  const { data } = await authenticated.post<StateRegistration[]>(`/stateregistrations/${id}/change`)
  return data
}
