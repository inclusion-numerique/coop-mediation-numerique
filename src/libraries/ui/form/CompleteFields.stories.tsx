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
    children: <input aria-label="Horaires" className="fr-input" />,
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
  name: 'Compléter déplie les champs et place le focus sur le premier',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    const bouton = canvas.getByRole('button', { name: 'Compléter' })
    await userEvent.click(bouton)

    await expect(
      canvas.getByRole('textbox', { name: 'Horaires' }),
    ).toHaveFocus()
    await expect(bouton).not.toBeInTheDocument()
  },
}
