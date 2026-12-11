import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { CompleteFields } from './CompleteFields'

const meta: Meta<typeof CompleteFields> = {
  title: 'Librairies/ui/Formulaire/CompleteFields',
  component: CompleteFields,
  args: {
    id: 'informations-complementaires',
    title: 'Informations complémentaires',
    description: 'Ces informations sont facultatives',
    children: <p className="fr-mb-0">Champs à compléter</p>,
  },
}

export default meta

type Story = StoryObj<typeof CompleteFields>

export const Replie: Story = { name: 'Champs repliés' }

export const Deplie: Story = {
  name: 'Champs dépliés',
  args: { defaultCanComplete: true },
}

export const Depliage: Story = {
  name: 'Compléter déplie les champs',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    const bouton = canvas.getByRole('button', { name: 'Compléter' })
    await userEvent.click(bouton)

    await expect(canvas.getByText('Champs à compléter')).toBeVisible()
    await expect(bouton).not.toBeInTheDocument()
  },
}
