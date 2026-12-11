import type { Meta, StoryObj } from '@storybook/react'
import { useStore } from '@tanstack/react-form'
import { expect } from 'storybook/test'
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

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const depart: { nombre: number | undefined } = { nombre: 3 }

const SaisieSuivie = () => {
  const form = useAppForm({ defaultValues: depart })
  const nombre = useStore(form.store, (state) => state.values.nombre)

  return (
    <form.AppForm>
      <form.AppField name="nombre">
        {(field) => (
          <field.StepperStacked
            isPending={false}
            label="Nombre"
            addTitle="Ajouter"
            removeTitle="Retirer"
            max={10}
          />
        )}
      </form.AppField>
      <output aria-label="Nombre saisi">{String(nombre)}</output>
    </form.AppForm>
  )
}

const viderLeChamp = async ({ canvas, userEvent }: Scenario) =>
  userEvent.clear(await canvas.findByRole('spinbutton'))

const cliquerSur = async ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(await canvas.findByRole('button', { name: bouton }))

const nombreSaisi = ({ canvas }: Scenario) =>
  canvas.getByLabelText('Nombre saisi')

export const AjoutApresVidage: Story = {
  name: 'Ajouter dans un champ vidé repart de zéro',
  tags: ['interaction'],
  render: () => <SaisieSuivie />,
  play: async (scenario) => {
    await viderLeChamp(scenario)
    await cliquerSur(scenario, 'Ajouter')

    await expect(nombreSaisi(scenario)).toHaveTextContent(/^1$/)
  },
}

export const RetraitApresVidage: Story = {
  name: 'On ne peut pas retirer d’un champ vidé',
  tags: ['interaction'],
  render: () => <SaisieSuivie />,
  play: async (scenario) => {
    await viderLeChamp(scenario)

    await expect(
      scenario.canvas.getByRole('button', { name: 'Retirer' }),
    ).toBeDisabled()
  },
}
