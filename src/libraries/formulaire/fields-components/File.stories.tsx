import type { Meta, StoryObj } from '@storybook/react'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { File } from './File'

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
}: {
  valeur: globalThis.File | undefined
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
          <field.File
            isPending={enAttente}
            label="Fichier à importer"
            hint="Format Excel (.xlsx)"
            accept=".xlsx"
          />
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof File> = {
  title: 'Librairies/formulaire/File',
  component: File,
}

export default meta

type Story = StoryObj<typeof File>

export const Vide: Story = {
  name: 'Vide',
  render: () => <Demonstration valeur={undefined} />,
}

export const EnErreur: Story = {
  name: 'En erreur',
  render: () => (
    <Demonstration valeur={undefined} erreur="Veuillez choisir un fichier" />
  ),
}

export const Desactive: Story = {
  name: 'Désactivé',
  render: () => <Demonstration valeur={undefined} enAttente />,
}
