import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { ElementDuMenu } from '../components/ElementDuMenu'
import { idDuNomDuTag } from '../presenters/nom-du-tag.presenter'
import { MenuDActionsDuTag } from './MenuDActionsDuTag.slot'

const meta: Meta<typeof MenuDActionsDuTag> = {
  title: 'Slots/Tags/Menu d’actions d’un tag',
  component: MenuDActionsDuTag,
  tags: ['interaction'],
  args: {
    tagId: '00000000-0000-4000-8000-000000000011',
    children: (
      <ElementDuMenu
        icone="fr-icon-edit-line"
        libelle="Modifier"
        onClick={() => undefined}
      />
    ),
  },
  render: (args) => (
    <>
      <p>Ailleurs dans la page</p>
      <p id={idDuNomDuTag(args.tagId)}>Numérique</p>
      <MenuDActionsDuTag {...args} />
    </>
  ),
}

export default meta

type Story = StoryObj<typeof MenuDActionsDuTag>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const bouton = ({ canvas }: Scenario) =>
  canvas.getByRole('button', { name: 'Actions sur le tag Numérique' })

const menuOuvert = (scenario: Scenario) =>
  waitFor(
    () => expect(bouton(scenario)).toHaveAttribute('aria-expanded', 'true'),
    { timeout: 500 },
  )

const ouvrirLeMenu = (scenario: Scenario) =>
  waitFor(
    async () => {
      await scenario.userEvent.click(bouton(scenario))
      await menuOuvert(scenario)
    },
    { timeout: 5000 },
  )

const menuFerme = (scenario: Scenario) =>
  waitFor(() =>
    expect(bouton(scenario)).toHaveAttribute('aria-expanded', 'false'),
  )

export const ClicAilleurs: Story = {
  name: 'Cliquer ailleurs referme le menu',
  play: async (scenario) => {
    await ouvrirLeMenu(scenario)
    await scenario.userEvent.click(
      scenario.canvas.getByText('Ailleurs dans la page'),
    )

    await menuFerme(scenario)
  },
}

export const ActionChoisie: Story = {
  name: 'Choisir une action referme le menu',
  play: async (scenario) => {
    await ouvrirLeMenu(scenario)
    await scenario.userEvent.click(
      scenario.canvas.getByRole('button', { name: 'Modifier' }),
    )

    await menuFerme(scenario)
  },
}
