import type { Meta, StoryObj } from '@storybook/react'
import { useAppForm } from '@/libraries/formulaire/hooks'
import MultiSelect from './MultiSelect'

const options = [
  { value: '', label: 'Sélectionnez une option' },
  { value: 'demarches', label: 'Aide aux démarches' },
  { value: 'securite', label: 'Sécurité numérique' },
]

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
}: {
  valeur: string[]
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
          <field.MultiSelect
            isPending={enAttente}
            label="Services proposés"
            hint="Plusieurs choix possibles"
            options={options}
          />
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof MultiSelect> = {
  title: 'Librairies/formulaire/MultiSelect',
  component: MultiSelect,
}

export default meta

type Story = StoryObj<typeof MultiSelect>

export const Vide: Story = {
  name: 'Vide',
  render: () => <Demonstration valeur={[]} />,
}

export const EnErreur: Story = {
  name: 'En erreur',
  render: () => (
    <Demonstration valeur={[]} erreur="Veuillez choisir au moins un service" />
  ),
}

export const Desactive: Story = {
  name: 'Désactivé',
  render: () => <Demonstration valeur={[]} enAttente />,
}
