import { createModal } from '@codegouvfr/react-dsfr/Modal'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { RendreLeFocus } from './RendreLeFocus'

const modale = createModal({
  id: 'modale-ouverte-sans-bouton-declare',
  isOpenedByDefault: false,
})

const meta: Meta<typeof RendreLeFocus> = {
  title: 'Librairies/ui/Composants/RendreLeFocus',
  component: RendreLeFocus,
  render: () => (
    <>
      <RendreLeFocus />
      <modale.Component title="Détail">Contenu de la modale</modale.Component>
      <button type="button" onClick={() => modale.open()}>
        Voir le détail
      </button>
    </>
  ),
}

export default meta

type Story = StoryObj<typeof RendreLeFocus>

export const ALaFermeture: Story = {
  name: 'Fermer une modale rend le focus à ce qui l’a ouverte',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await waitFor(() =>
      expect(
        document.querySelector('#modale-ouverte-sans-bouton-declare'),
      ).toHaveAttribute('data-fr-js-modal'),
    )
    await userEvent.click(
      canvas.getByRole('button', { name: 'Voir le détail' }),
    )
    await canvas.findByRole('dialog', { name: 'Détail' })
    await userEvent.click(canvas.getByRole('button', { name: 'Fermer' }))

    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Voir le détail' }),
      ).toHaveFocus(),
    )
  },
}
