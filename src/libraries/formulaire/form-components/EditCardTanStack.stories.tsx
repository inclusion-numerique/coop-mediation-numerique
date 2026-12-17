import type { Meta, StoryObj } from '@storybook/react'
import { useStore } from '@tanstack/react-form'
import { expect, waitFor } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import EditCardTanStack from './EditCardTanStack'

const Demonstration = ({
  remplie = true,
  modifiable = true,
  enregistree = true,
}: {
  remplie?: boolean
  modifiable?: boolean
  enregistree?: boolean
}) => {
  const form = useAppForm({
    defaultValues: { description: remplie ? 'Un lieu ouvert à tous.' : '' },
  })
  const description = useStore(form.store, (etat) => etat.values.description)

  return (
    <EditCardTanStack
      title="Description du lieu"
      description="Décrivez ici le lieu et ses activités."
      form={form}
      isPending={false}
      noRefresh
      estEnregistree={() => enregistree}
      isEmpty={!remplie}
      canEdit={modifiable}
      view={<p className="fr-mb-0">{description}</p>}
      emptyState={
        <p className="fr-mb-0 fr-text-mention--grey">Non renseigné</p>
      }
      edition={
        <form.AppField
          name="description"
          validators={{
            onSubmit: ({ value }) =>
              value === ''
                ? { message: 'Veuillez décrire le lieu' }
                : undefined,
          }}
        >
          {(field) => <field.Input isPending={false} label="Description" />}
        </form.AppField>
      }
    />
  )
}

const meta: Meta<typeof EditCardTanStack> = {
  title: 'Librairies/formulaire/EditCardTanStack',
  component: EditCardTanStack,
}

export default meta

type Story = StoryObj<typeof EditCardTanStack>

export const Lecture: Story = {
  name: 'Lecture',
  render: () => <Demonstration />,
}

export const Edition: Story = {
  name: 'Modifier place le focus sur le premier champ',
  tags: ['interaction'],
  render: () => <Demonstration />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole('button', { name: /^Modifier/ }),
    )
    const champ = await canvas.findByRole(
      'textbox',
      { name: 'Description' },
      { timeout: 5000 },
    )
    await waitFor(() => expect(champ).toHaveFocus())
  },
}

export const Vide: Story = {
  name: 'Vide',
  render: () => <Demonstration remplie={false} />,
}

export const LectureSeule: Story = {
  name: 'Lecture seule',
  render: () => <Demonstration modifiable={false} />,
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const decrire = async (
  { canvas, userEvent }: Scenario,
  description: string,
) => {
  await userEvent.click(
    await canvas.findByRole('button', { name: /^Modifier/ }),
  )
  const champ = await canvas.findByRole('textbox', { name: 'Description' })
  await userEvent.clear(champ)
  await userEvent.type(champ, description)
}

const cliquerSur = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(canvas.getByRole('button', { name: bouton }))

const editionFermee = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByRole('textbox')).not.toBeInTheDocument())

export const Enregistrement: Story = {
  name: 'Enregistrer referme l’édition sur la nouvelle valeur',
  tags: ['interaction'],
  render: () => <Demonstration />,
  play: async (scenario) => {
    await decrire(scenario, 'Un lieu sur rendez-vous.')
    await cliquerSur(scenario, 'Enregistrer')

    await editionFermee(scenario)
    await expect(
      scenario.canvas.getByText('Un lieu sur rendez-vous.'),
    ).toBeVisible()
  },
}

export const Annulation: Story = {
  name: 'Annuler referme l’édition et abandonne la saisie',
  tags: ['interaction'],
  render: () => <Demonstration />,
  play: async (scenario) => {
    await decrire(scenario, 'Un lieu sur rendez-vous.')
    await cliquerSur(scenario, 'Annuler')

    await editionFermee(scenario)
    await expect(
      scenario.canvas.getByText('Un lieu ouvert à tous.'),
    ).toBeVisible()
    await waitFor(() =>
      expect(
        scenario.canvas.getByRole('button', { name: /^Modifier/ }),
      ).toHaveFocus(),
    )
  },
}

export const EntreeAuClavier: Story = {
  name: 'Appuyer sur Entrée enregistre la saisie',
  tags: ['interaction'],
  render: () => <Demonstration />,
  play: async (scenario) => {
    await decrire(scenario, 'Un lieu sur rendez-vous.{Enter}')

    await editionFermee(scenario)
    await expect(
      scenario.canvas.getByText('Un lieu sur rendez-vous.'),
    ).toBeVisible()
  },
}

export const Refus: Story = {
  name: 'Un refus laisse l’édition ouverte avec la saisie',
  tags: ['interaction'],
  render: () => <Demonstration enregistree={false} />,
  play: async (scenario) => {
    await decrire(scenario, 'Un lieu sur rendez-vous.')
    await cliquerSur(scenario, 'Enregistrer')

    await expect(
      scenario.canvas.getByRole('textbox', { name: 'Description' }),
    ).toHaveValue('Un lieu sur rendez-vous.')
  },
}

export const SaisieInvalide: Story = {
  name: 'Une saisie invalide s’annonce et ramène le focus sur le champ',
  tags: ['interaction'],
  render: () => <Demonstration />,
  play: async (scenario) => {
    await decrire(scenario, ' {Backspace}')
    await cliquerSur(scenario, 'Enregistrer')

    await expect(await scenario.canvas.findByRole('alert')).toHaveTextContent(
      'Veuillez décrire le lieu',
    )
    await expect(scenario.canvas.getByRole('textbox')).toHaveFocus()
  },
}

export const ErreurConservee: Story = {
  name: 'Quitter un champ en erreur sans le corriger garde son erreur',
  tags: ['interaction'],
  render: () => <Demonstration />,
  play: async (scenario) => {
    await decrire(scenario, ' {Backspace}')
    await cliquerSur(scenario, 'Enregistrer')
    await scenario.canvas.findByRole('alert')
    await scenario.userEvent.tab()

    await expect(scenario.canvas.getByRole('alert')).toHaveTextContent(
      'Veuillez décrire le lieu',
    )
  },
}
