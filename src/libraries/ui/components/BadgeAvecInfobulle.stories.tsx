import type { Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import { BadgeAvecInfobulle } from './BadgeAvecInfobulle'

const meta: Meta<typeof BadgeAvecInfobulle> = {
  title: 'Librairies/ui/Composants/BadgeAvecInfobulle',
  component: BadgeAvecInfobulle,
  decorators: [(Story) => <div className="fr-p-10w">{Story()}</div>],
}

export default meta

type Story = StoryObj<typeof BadgeAvecInfobulle>

export const SansInfobulle: Story = {
  name: 'Sans infobulle',
  args: { libelle: 'Actif', classe: 'fr-badge--success', infobulle: null },
}

export const InfobulleOuverte: Story = {
  name: 'Infobulle ouverte',
  args: {
    libelle: 'Inactif',
    classe: 'fr-badge--warning',
    infobulle: 'Aucune activité enregistrée depuis 90 jours.',
    small: true,
  },
  play: async ({ canvas, userEvent }) => {
    const bouton = canvas.getByRole('button')
    await waitFor(async () => {
      await userEvent.unhover(bouton)
      await userEvent.hover(bouton)
      await expect(screen.getByText(/Aucune activité/)).toHaveClass(
        'fr-tooltip--shown',
      )
    })
  },
}
