import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { BoutonEnregistrerUneActivite } from './BoutonEnregistrerUneActivite.slot'
import CreateCraModal from './CreateCraModal.slot'

const meta: Meta<typeof CreateCraModal> = {
  title: 'Slots/Activités/Choisir le type d’activité',
  component: CreateCraModal,
  tags: ['interaction'],
  args: { isMediateur: true, isCoordinateur: true },
  render: (args) => (
    <>
      <BoutonEnregistrerUneActivite />
      <CreateCraModal {...args} />
    </>
  ),
}

export default meta

type Story = StoryObj<typeof CreateCraModal>

export const TypeChoisi: Story = {
  name: 'Choisir un type d’activité referme la modale',
  play: async ({ canvas, userEvent }) => {
    await waitFor(() =>
      expect(canvas.getByRole('dialog', { hidden: true })).toHaveAttribute(
        'data-fr-js-modal',
      ),
    )
    await userEvent.click(
      canvas.getByRole('button', { name: 'Enregistrer une activité' }),
    )
    await canvas.findByRole('dialog', {
      name: 'Compléter un compte-rendu d’activité',
    })
    await userEvent.click(
      canvas.getByRole('button', { name: 'Atelier collectif' }),
    )

    await waitFor(() =>
      expect(canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
  },
}
