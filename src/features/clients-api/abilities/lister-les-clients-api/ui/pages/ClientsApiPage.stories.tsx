import type { Meta, StoryObj } from '@storybook/react'
import {
  ClientApiId,
  NomDuClientApi,
  PorteeApi,
} from '@/features/clients-api/domain'
import { ClientsApiPage } from './ClientsApiPage'

const meta: Meta<typeof ClientsApiPage> = {
  title: 'Pages/Clients API/Liste des clients API',
  component: ClientsApiPage,
}

export default meta

type Story = StoryObj<typeof ClientsApiPage>

export const AvecClients: Story = {
  name: 'Avec des clients',
  args: {
    clients: [
      {
        id: ClientApiId('00000000-0000-4000-8000-000000000001'),
        nom: NomDuClientApi('Tableau de bord fictif'),
        portees: [PorteeApi('Activites'), PorteeApi('Statistiques')],
        validite: { debut: new Date('2026-01-01T00:00:00.000Z'), fin: null },
        creeLe: new Date('2026-01-01T00:00:00.000Z'),
        modifieLe: new Date('2026-02-01T00:00:00.000Z'),
      },
      {
        id: ClientApiId('00000000-0000-4000-8000-000000000002'),
        nom: NomDuClientApi('Cartographie fictive'),
        portees: [PorteeApi('LieuxActivite')],
        validite: {
          debut: new Date('2025-01-01T00:00:00.000Z'),
          fin: new Date('2025-12-31T00:00:00.000Z'),
        },
        creeLe: new Date('2024-12-15T00:00:00.000Z'),
        modifieLe: new Date('2024-12-15T00:00:00.000Z'),
      },
    ],
  },
}

export const Vide: Story = {
  name: 'Aucun client',
  args: { clients: [] },
}
