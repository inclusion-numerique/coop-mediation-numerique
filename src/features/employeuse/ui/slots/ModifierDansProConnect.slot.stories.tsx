import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { SE_DECONNECTER_KEY } from '../../action/se-deconnecter.key'
import { ModifierDansProConnect } from './ModifierDansProConnect.slot'

const meta: Meta<typeof ModifierDansProConnect> = {
  title: 'Slots/Employeuse/Modifier dans ProConnect',
  component: ModifierDansProConnect,
  tags: ['interaction'],
  args: { gestionDesOrganisations: 'https://proconnect.example.org/gestion' },
  decorators: [
    (Story) => (
      <ActionTemoin bind={SE_DECONNECTER_KEY} reponse={undefined}>
        {Story()}
      </ActionTemoin>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof ModifierDansProConnect>

export const Modification: Story = {
  name: 'Modifier déconnecte et conduit vers ProConnect',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Modifier dans ProConnect' }),
    )

    await waitFor(() =>
      expect(donneesEnvoyees(canvas)).toEqual([
        '/redirection?url=https%3A%2F%2Fproconnect.example.org%2Fgestion',
      ]),
    )
  },
}
