import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import BackButtonWithModal from './BackButtonWithModal'

const meta: Meta<typeof BackButtonWithModal> = {
  title: 'Librairies/ui/Composants/BackButtonWithModal',
  component: BackButtonWithModal,
  args: {
    modalTitle: 'Quitter sans enregistrer',
    modalContent: 'Vos modifications seront perdues.',
    href: '/coop',
  },
}

export default meta

type Story = StoryObj<typeof BackButtonWithModal>

export const Fermee: Story = { name: 'Modale fermée' }

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  const bouton = canvas.getByRole('button', { name: 'Retour' })
  await waitFor(async () => {
    await userEvent.click(bouton)
    await expect(document.querySelector('#back-button-modal')).toHaveClass(
      'fr-modal--opened',
    )
  })
}

export const Ouverte: Story = {
  name: 'Modale ouverte',
  play: ouvrirLaModale,
}

export const Annulation: Story = {
  name: 'Annuler referme la modale et reste sur la page',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await scenario.userEvent.click(
      await scenario.canvas.findByRole('button', { name: 'Annuler' }),
    )

    await waitFor(() =>
      expect(scenario.canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
  },
}
