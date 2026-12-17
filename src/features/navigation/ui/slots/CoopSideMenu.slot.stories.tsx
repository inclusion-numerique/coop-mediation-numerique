import { createModal } from '@codegouvfr/react-dsfr/Modal'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import CoopSideMenu from './CoopSideMenu.slot'

const saisie = createModal({
  id: 'saisie-d-une-activite',
  isOpenedByDefault: false,
})

const meta: Meta<typeof CoopSideMenu> = {
  title: 'Slots/Navigation/Menu de la Coop',
  component: CoopSideMenu,
  tags: ['interaction'],
  args: {
    user: {
      role: 'User',
      inscriptionValidee: '2026-01-15',
      name: 'Camille Exemple',
      email: 'camille.exemple@example.com',
      firstName: 'Camille',
      lastName: 'Exemple',
      usurper: null,
      emplois: [],
      coordinateur: null,
      mediateur: {
        id: 'c0000000-0000-4000-8000-000000000001',
        _count: { enActivite: 1 },
        coordinations: [],
      },
    },
    titreDesStatistiques: 'Mes statistiques',
    saisieDUneActivite: saisie.id,
  },
  render: (args) => (
    <>
      <CoopSideMenu {...args} />
      <saisie.Component title="Enregistrer une activité">
        <p>Choix de l’activité</p>
      </saisie.Component>
    </>
  ),
}

export default meta

type Story = StoryObj<typeof CoopSideMenu>

export const Saisie: Story = {
  name: 'Enregistrer une activité ouvre le choix de l’activité',
  play: async ({ canvas, userEvent }) => {
    await waitFor(() =>
      expect(document.querySelector(`#${saisie.id}`)).toHaveAttribute(
        'data-fr-js-modal',
      ),
    )
    await userEvent.click(
      canvas.getByRole('button', { name: 'Enregistrer une activité' }),
    )

    await waitFor(() => expect(canvas.getByRole('dialog')).toBeVisible())
  },
}
