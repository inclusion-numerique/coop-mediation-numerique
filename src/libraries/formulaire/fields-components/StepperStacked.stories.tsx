import type { Meta, StoryObj } from '@storybook/react'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { StepperStacked } from './StepperStacked'

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
}: {
  valeur: number | undefined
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
          <field.StepperStacked
            isPending={enAttente}
            label="Bénéficiaires anonymes"
            addTitle="Ajouter un bénéficiaire"
            removeTitle="Retirer un bénéficiaire"
            max={10}
          />
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof StepperStacked> = {
  title: 'Librairies/formulaire/StepperStacked',
  component: StepperStacked,
}

export default meta

type Story = StoryObj<typeof StepperStacked>

export const Nominal: Story = {
  name: 'Nominal',
  render: () => <Demonstration valeur={3} />,
}

export const AuMinimum: Story = {
  name: 'Au minimum',
  render: () => <Demonstration valeur={0} />,
}

export const AuMaximum: Story = {
  name: 'Au maximum',
  render: () => <Demonstration valeur={10} />,
}

export const EnErreur: Story = {
  name: 'En erreur',
  render: () => (
    <Demonstration valeur={undefined} erreur="Veuillez renseigner un nombre" />
  ),
}
