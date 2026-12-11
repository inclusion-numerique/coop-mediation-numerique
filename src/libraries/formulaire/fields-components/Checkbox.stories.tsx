import type { Meta, StoryObj } from '@storybook/react'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { InternetIcon, MailSendIcon } from '@/libraries/pictograms/digital'
import { Checkbox } from './Checkbox'

const options = [
  {
    label: 'Gérer ses courriels',
    value: 'courriels',
    hint: 'Boîte de réception, pièces jointes',
    extra: { illustration: MailSendIcon },
  },
  {
    label: 'Naviguer sur internet',
    value: 'internet',
    extra: { illustration: InternetIcon },
  },
]

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
  presentation = 'tuiles',
}: {
  valeur: string[]
  erreur?: string
  enAttente?: boolean
  presentation?: 'tuiles' | 'simples'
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
          <field.Checkbox
            isPending={enAttente}
            isTiled={presentation === 'tuiles'}
            legend="Thématiques abordées"
            options={options}
          />
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof Checkbox> = {
  title: 'Librairies/formulaire/Checkbox',
  component: Checkbox,
}

export default meta

type Story = StoryObj<typeof Checkbox>

export const EnTuiles: Story = {
  name: 'En tuiles',
  render: () => <Demonstration valeur={['courriels']} />,
}

export const Simples: Story = {
  name: 'Cases simples',
  render: () => <Demonstration valeur={['courriels']} presentation="simples" />,
}

export const EnErreur: Story = {
  name: 'En erreur',
  render: () => (
    <Demonstration
      valeur={[]}
      erreur="Veuillez choisir au moins une thématique"
    />
  ),
}

export const Desactivees: Story = {
  name: 'Désactivées',
  render: () => <Demonstration valeur={['courriels']} enAttente />,
}
