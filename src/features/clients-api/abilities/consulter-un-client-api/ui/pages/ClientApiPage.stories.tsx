import Button from '@codegouvfr/react-dsfr/Button'
import type { Meta, StoryObj } from '@storybook/react'
import {
  ClientApiId,
  NomDuClientApi,
  PorteeApi,
} from '@/features/clients-api/domain'
import { ClientApiPage } from './ClientApiPage'

const meta: Meta<typeof ClientApiPage> = {
  title: 'Pages/Clients API/Client API',
  component: ClientApiPage,
}

export default meta

type Story = StoryObj<typeof ClientApiPage>

export const Nominal: Story = {
  name: 'Client API',
  args: {
    client: {
      id: ClientApiId('00000000-0000-4000-8000-000000000001'),
      nom: NomDuClientApi('Tableau de bord fictif'),
      portees: [PorteeApi('Activites')],
      validite: { debut: new Date('2026-01-01T00:00:00.000Z'), fin: null },
      creeLe: new Date('2026-01-01T00:00:00.000Z'),
      modifieLe: new Date('2026-02-01T00:00:00.000Z'),
    },
    secret: <Button>Générer un secret</Button>,
    modification: <Button>Enregistrer</Button>,
  },
}
