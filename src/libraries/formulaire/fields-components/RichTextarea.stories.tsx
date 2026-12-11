import type { Meta, StoryObj } from '@storybook/react'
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
