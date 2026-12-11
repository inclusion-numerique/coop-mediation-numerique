import type { Meta, StoryObj } from '@storybook/react'
import { provide } from '@/libraries/nextjs/injection'
import { INVITER_DES_MEMBRES_ACTION_KEY } from '../../action/inviter-des-membres.key'
import { RECHERCHER_DES_MEDIATEURS_A_INVITER_ACTION_KEY } from '../../action/rechercher-des-mediateurs-a-inviter.key'
import { InviterMembresPage } from './InviterMembresPage'

const meta: Meta<typeof InviterMembresPage> = {
  title: 'Pages/Équipe/Inviter des membres',
  component: InviterMembresPage,
  decorators: [
    (Story) => {
      provide(RECHERCHER_DES_MEDIATEURS_A_INVITER_ACTION_KEY, async () => ({
        success: true as const,
        data: { mediateurs: [], total: 0 },
      }))
      provide(INVITER_DES_MEMBRES_ACTION_KEY, async () => ({
        success: true as const,
        data: { envoyees: [], ecartees: [], echecs: [] },
      }))
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof InviterMembresPage>

export const Nominal: Story = { name: 'Aucune personne choisie' }
