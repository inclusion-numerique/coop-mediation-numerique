import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import MultiSelect from './MultiSelect'

const options = [
  { value: 'demarches', label: 'Aide aux démarches' },
  { value: 'securite', label: 'Sécurité numérique' },
  { value: 'parentalite', label: 'Parentalité' },
]

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
}: {
  valeur?: string[] | undefined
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
          <div style={{ minHeight: 320 }}>
            <field.MultiSelect
              isPending={enAttente}
              label="Services proposés"
              hint="Plusieurs choix possibles"
              options={options}
            />
            <field.SelectedItems<string>
              itemToKey={(valeur) => valeur}
              itemToString={(valeur) =>
                options.find(({ value }) => value === valeur)?.label ?? valeur
              }
            />
          </div>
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

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const champ = ({ canvas }: Scenario) =>
  canvas.findByRole('combobox', { name: /Services proposés/ })

const etiquette = ({ canvas }: Scenario, libelle: string) =>
  canvas.findByRole('button', { name: `Retirer ${libelle}` })

export const ParcoursAuClavier: Story = {
  name: 'Les flèches parcourent la liste, seule Entrée ajoute un choix',
  tags: ['interaction'],
  render: () => <Demonstration valeur={[]} />,
  play: async (scenario) => {
    await scenario.userEvent.click(await champ(scenario))
    await scenario.userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    await expect(
      scenario.canvas.queryByRole('button', { name: /Retirer/ }),
    ).not.toBeInTheDocument()
    await scenario.userEvent.keyboard('{Enter}')

    await expect(await etiquette(scenario, 'Parentalité')).toBeVisible()
  },
}

export const ChoixSuccessifs: Story = {
  name: 'Une option déjà choisie n’est plus proposée',
  tags: ['interaction'],
  render: () => <Demonstration valeur={undefined} />,
  play: async (scenario) => {
    await scenario.userEvent.click(await champ(scenario))
    await scenario.userEvent.keyboard('{ArrowDown}{Enter}')
    await etiquette(scenario, 'Aide aux démarches')
    await waitFor(async () => expect(await champ(scenario)).toHaveValue(''))
    await scenario.userEvent.keyboard('{ArrowDown}')
    await scenario.canvas.findByRole('option', { name: 'Sécurité numérique' })

    await expect(
      scenario.canvas.queryByRole('option', { name: 'Aide aux démarches' }),
    ).not.toBeInTheDocument()
  },
}

export const Recherche: Story = {
  name: 'La saisie filtre la liste sans tenir compte des accents',
  tags: ['interaction'],
  render: () => <Demonstration valeur={[]} />,
  play: async (scenario) => {
    await scenario.userEvent.type(await champ(scenario), 'securi')
    await scenario.canvas.findByRole('option', { name: 'Sécurité numérique' })

    await waitFor(() =>
      expect(scenario.canvas.getAllByRole('option')).toHaveLength(1),
    )
  },
}

export const ReprendreUnChoixRetire: Story = {
  name: 'Un choix retiré peut être repris, et le focus revient au champ',
  tags: ['interaction'],
  render: () => <Demonstration valeur={[]} />,
  play: async (scenario) => {
    await scenario.userEvent.click(await champ(scenario))
    await scenario.userEvent.keyboard('{ArrowDown}{Enter}')
    await scenario.userEvent.click(
      await etiquette(scenario, 'Aide aux démarches'),
    )
    await waitFor(async () => expect(await champ(scenario)).toHaveFocus())
    await scenario.userEvent.keyboard('{ArrowDown}')
    await scenario.canvas.findByRole('option', { name: 'Aide aux démarches' })
    await scenario.userEvent.keyboard('{Enter}')

    await expect(await etiquette(scenario, 'Aide aux démarches')).toBeVisible()
    await expect(await champ(scenario)).toHaveValue('')
  },
}
