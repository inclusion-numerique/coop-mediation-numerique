import type { Meta, StoryObj } from '@storybook/react'
import { useStore } from '@tanstack/react-form'
import { expect } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { Stepper } from './Stepper'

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
          <field.Stepper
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

const meta: Meta<typeof Stepper> = {
  title: 'Librairies/formulaire/Stepper',
  component: Stepper,
}

export default meta

type Story = StoryObj<typeof Stepper>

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

const SaisieSuivie = (limites: { max?: number; step?: number }) => {
  const form = useAppForm({ defaultValues: depart })
  const nombre = useStore(form.store, (state) => state.values.nombre)

  return (
    <form.AppForm>
      <form.AppField name="nombre">
        {(field) => (
          <field.Stepper
            isPending={false}
            label="Nombre"
            addTitle="Ajouter"
            removeTitle="Retirer"
            {...limites}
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

    await expect(nombreSaisi(scenario)).toHaveTextContent('1')
  },
}

export const AjoutApresVidageAvecMaximum: Story = {
  name: 'Ajouter dans un champ vidé repart de zéro, même avec un maximum',
  tags: ['interaction'],
  render: () => <SaisieSuivie max={10} />,
  play: async (scenario) => {
    await viderLeChamp(scenario)
    await cliquerSur(scenario, 'Ajouter')

    await expect(nombreSaisi(scenario)).toHaveTextContent(/^1$/)
  },
}

export const RetraitApresVidage: Story = {
  name: 'Retirer dans un champ vidé reste au minimum',
  tags: ['interaction'],
  render: () => <SaisieSuivie />,
  play: async (scenario) => {
    await viderLeChamp(scenario)
    await cliquerSur(scenario, 'Retirer')

    await expect(nombreSaisi(scenario)).toHaveTextContent('0')
  },
}

export const Pas: Story = {
  name: 'Ajouter avance du pas demandé',
  tags: ['interaction'],
  render: () => <SaisieSuivie step={5} />,
  play: async (scenario) => {
    await cliquerSur(scenario, 'Ajouter')

    await expect(nombreSaisi(scenario)).toHaveTextContent('8')
  },
}
