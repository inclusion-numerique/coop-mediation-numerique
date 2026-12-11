import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { SE_DECONNECTER_KEY } from '../../action/se-deconnecter.key'
import { StructureARenseignerDansProConnect } from './StructureARenseignerDansProConnect.slot'

const meta: Meta<typeof StructureARenseignerDansProConnect> = {
  title: 'Slots/Employeuse/Renseigner sa structure dans ProConnect',
  component: StructureARenseignerDansProConnect,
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

type Story = StoryObj<typeof StructureARenseignerDansProConnect>

export const Renseignement: Story = {
  name: 'Renseigner sa structure déconnecte et conduit vers ProConnect',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', {
        name: 'Renseigner ma structure dans ProConnect',
      }),
    )

    await waitFor(() =>
      expect(donneesEnvoyees(canvas)).toEqual([
        '/redirection?url=https%3A%2F%2Fproconnect.example.org%2Fgestion',
      ]),
    )
  },
}
