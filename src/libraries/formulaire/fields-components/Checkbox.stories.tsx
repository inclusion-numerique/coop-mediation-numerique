import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { InternetIcon, MailSendIcon } from '@/libraries/pictograms/digital'
import { Checkbox } from './Checkbox'

const options = [
  {
    label: 'Gérer ses courriels',
    value: 'courriels',
    hint: 'Boîte de réception, pièces jointes',
    extra: {
      illustration: MailSendIcon,
      tooltips: ['Boîte de réception', 'Pièces jointes'],
    },
  },
  {
    label: 'Naviguer sur internet',
    value: 'internet',
    extra: { illustration: InternetIcon },
  },
]

const optionsSimples = [
  { label: 'Lire les activités', value: 'lecture' },
  { label: 'Modifier les activités', value: 'ecriture' },
]

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
  presentation = 'tuiles',
  exclusives = [],
}: {
  valeur: string[]
  erreur?: string
  enAttente?: boolean
  presentation?: 'tuiles' | 'simples'
  exclusives?: readonly string[]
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
            legend={
              presentation === 'tuiles' ? 'Thématiques abordées' : 'Permissions'
            }
            options={presentation === 'tuiles' ? options : optionsSimples}
            exclusives={exclusives}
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
  render: () => <Demonstration valeur={['lecture']} presentation="simples" />,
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

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const caseACocher = ({ canvas }: Scenario, nom: RegExp) =>
  canvas.findByRole('checkbox', { name: nom })

const basculer = async (scenario: Scenario, nom: RegExp) =>
  scenario.userEvent.click(await caseACocher(scenario, nom))

export const ChoixMultiple: Story = {
  name: 'Décocher une case garde les autres cochées',
  tags: ['interaction'],
  render: () => <Demonstration valeur={['courriels']} />,
  play: async (scenario) => {
    await basculer(scenario, /Naviguer sur internet/)
    await basculer(scenario, /Gérer ses courriels/)

    await expect(
      await caseACocher(scenario, /Naviguer sur internet/),
    ).toBeChecked()
    await expect(
      await caseACocher(scenario, /Gérer ses courriels/),
    ).not.toBeChecked()
  },
}

export const ValeurExclusive: Story = {
  name: 'Une valeur exclusive décoche les autres, et inversement',
  tags: ['interaction'],
  render: () => (
    <Demonstration valeur={['courriels']} exclusives={['internet']} />
  ),
  play: async (scenario) => {
    await basculer(scenario, /Naviguer sur internet/)
    await expect(
      await caseACocher(scenario, /Gérer ses courriels/),
    ).not.toBeChecked()
    await basculer(scenario, /Gérer ses courriels/)

    await expect(
      await caseACocher(scenario, /Naviguer sur internet/),
    ).not.toBeChecked()
  },
}

export const Aide: Story = {
  name: 'L’aide d’une case se nomme d’après elle, sans entrer dans son nom',
  tags: ['interaction'],
  render: () => <Demonstration valeur={[]} />,
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('button', {
        name: /^Plus d’information\s: Gérer ses courriels$/,
      }),
    ).toHaveAccessibleDescription(/Boîte de réception.*Pièces jointes/)
    await expect(
      canvas.getByRole('checkbox', {
        name: 'Gérer ses courriels Boîte de réception, pièces jointes',
      }),
    ).toBeInTheDocument()
  },
}
