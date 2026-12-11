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

export const Ouverte: Story = {
  name: 'Modale ouverte',
  play: async ({ canvas, userEvent }) => {
    const bouton = canvas.getByRole('button', { name: 'Retour' })
    await waitFor(async () => {
      await userEvent.click(bouton)
      await expect(document.querySelector('#back-button-modal')).toHaveClass(
        'fr-modal--opened',
      )
    })
  },
}
