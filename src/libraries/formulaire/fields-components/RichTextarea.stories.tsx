import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { RichTextarea } from './RichTextarea'

const Demonstration = ({
  valeur,
  enAttente = false,
}: {
  valeur: string
  enAttente?: boolean
}) => {
  const form = useAppForm({ defaultValues: { champ: valeur } })

  return (
    <form.AppForm>
      <form.AppField name="champ">
        {(field) => (
          <field.RichTextarea
            isPending={enAttente}
            label="Notes"
            hint="Visibles par vous seulement"
          />
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof RichTextarea> = {
  title: 'Librairies/formulaire/RichTextarea',
  component: RichTextarea,
}

export default meta

type Story = StoryObj<typeof RichTextarea>

export const Vide: Story = {
  name: 'Vide',
  render: () => <Demonstration valeur="" />,
}

export const Rempli: Story = {
  name: 'Rempli',
  render: () => (
    <Demonstration valeur="<p>Un texte en <strong>gras</strong></p><ul><li><p>Premier point</p></li></ul>" />
  ),
}

export const MiseEnForme: Story = {
  name: 'Le texte sélectionné se met en gras',
  tags: ['interaction'],
  render: () => <Demonstration valeur="<p>Bonjour</p>" />,
  play: async ({ canvas, userEvent }) => {
    const saisie = await canvas.findByRole('textbox', { name: /Notes/ })
    await userEvent.tripleClick(canvas.getByText('Bonjour'))
    await userEvent.click(canvas.getByRole('button', { name: 'Gras' }))

    await expect(await canvas.findByRole('strong')).toHaveTextContent('Bonjour')
    await expect(saisie).toHaveFocus()
  },
}
