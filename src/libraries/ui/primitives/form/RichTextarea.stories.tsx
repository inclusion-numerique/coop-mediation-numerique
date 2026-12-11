import type { Meta, StoryObj } from '@storybook/react'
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
  args: { placeholder: 'Écrivez ici' },
}

export const AvecContenu: Story = {
  name: 'Avec un texte mis en forme',
  args: {
    value:
      '<h2>Bienvenue</h2><p>Un texte en <strong>gras</strong> avec <a href="https://exemple.fr">un lien</a>.</p><ul><li><p>Premier point</p></li><li><p>Second point</p></li></ul>',
  },
}
