import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { RichTextarea } from './RichTextarea'

const meta: Meta<typeof RichTextarea> = {
  title: 'Librairies/ui/Primitives/RichTextarea',
  component: RichTextarea,
  args: {
    id: 'notes',
    name: 'notes',
    label: 'Notes',
    hint: 'Visibles par vous seulement',
  },
}

export default meta

type Story = StoryObj<typeof RichTextarea>

export const Vide: Story = {
  name: 'Vide',
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('textbox', { name: /Notes/ }),
    ).toBeVisible()
  },
}

export const AvecContenu: Story = {
  name: 'Avec un texte mis en forme',
  args: {
    value:
      '<h2>Bienvenue</h2><p>Un texte en <strong>gras</strong> avec <a href="https://exemple.fr">un lien</a>.</p><ul><li><p>Premier point</p></li><li><p>Second point</p></li></ul>',
  },
}

export const Desactivee: Story = {
  name: 'Désactivée',
  args: { value: '<p>Un texte non modifiable.</p>', disabled: true },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('textbox', { name: /Notes/ }),
    ).toHaveAttribute('contenteditable', 'false')
  },
}

export const EnErreur: Story = {
  name: 'En erreur',
  args: { erreur: 'Veuillez renseigner une note' },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('textbox', { name: /Notes/ }),
    ).toHaveAccessibleDescription('Veuillez renseigner une note')
  },
}
