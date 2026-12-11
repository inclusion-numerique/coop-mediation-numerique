import type { Meta, StoryObj } from '@storybook/react'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { Select } from './Select'

const options = [
  { value: '', label: 'Sélectionnez une option' },
  { value: 'mediateur', label: 'Médiateur numérique' },
  { value: 'coordinateur', label: 'Coordinateur' },
]

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
}: {
  valeur: string
  erreur?: string
  enAttente?: boolean
}) => {
  const form = useAppForm({ defaultValues: { champ: valeur } })

  return (
    <form.AppForm>
      <form.AppField
        name="champ"
        defaultMeta={{ isTouched: true }}
        validators={{
          onMount: () =>
            erreur === undefined ? undefined : { message: erreur },
        }}
      >
        {(field) => (
          <field.Select
            isPending={enAttente}
            label="Votre rôle"
            options={options}
          />
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof Select> = {
  title: 'Librairies/formulaire/Select',
  component: Select,
}

export default meta

type Story = StoryObj<typeof Select>

export const Vide: Story = {
  name: 'Vide',
  render: () => <Demonstration valeur="" />,
}

export const Rempli: Story = {
  name: 'Rempli',
  render: () => <Demonstration valeur="coordinateur" />,
}

export const EnErreur: Story = {
  name: 'En erreur',
  render: () => <Demonstration valeur="" erreur="Veuillez choisir un rôle" />,
}

export const Desactive: Story = {
  name: 'Désactivé',
  render: () => <Demonstration valeur="mediateur" enAttente />,
}
