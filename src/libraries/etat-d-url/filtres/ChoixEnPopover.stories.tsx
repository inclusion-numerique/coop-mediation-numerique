import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { useState } from 'react'
import { expect, screen, waitFor } from 'storybook/test'
import { filtreDeChoix } from '../definition'
import { AdresseTemoin, adressesEcrites } from '../temoin'
import { ChoixEnPopover } from './ChoixEnPopover'

const filtreDuType = filtreDeChoix({
  titre: 'types',
  cle: 'types',
  choix: { individuel: 'Individuel', collectif: 'Collectif' },
})

const meta: Meta<typeof ChoixEnPopover> = {
  title: 'Librairies/etat-d-url/ChoixEnPopover',
  component: ChoixEnPopover,
  args: {
    titre: 'Type',
    sections: [{ filtre: filtreDuType, legende: 'Filtrer par :' }],
  },
}

export default meta

type Story = StoryObj<typeof ChoixEnPopover>

export const Ferme: Story = { name: 'Fermé' }

export const Actif: Story = {
  name: 'Filtre actif',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?types=individuel,collectif">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

export const Ouvert: Story = {
  name: 'Ouvert',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Type' }))
    await expect(
      await screen.findByRole('button', { name: 'Valider' }),
    ).toBeVisible()
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const aLAdresse =
  (adresse: string): Decorator =>
  (Story) => <AdresseTemoin adresse={adresse}>{Story()}</AdresseTemoin>

const adresseEcrite = async ({ canvas }: Scenario, adresse: string) =>
  waitFor(() => expect(adressesEcrites(canvas)).toEqual([adresse]))

const ouvrir = async ({ canvas, userEvent }: Scenario) => {
  await userEvent.click(canvas.getByRole('button', { name: /^Type/ }))
  await screen.findByRole('button', { name: 'Valider' })
}

const cocher = ({ userEvent }: Scenario, choix: string) =>
  userEvent.click(screen.getByRole('checkbox', { name: choix }))

const cliquerSur = ({ userEvent }: Scenario, bouton: string) =>
  userEvent.click(screen.getByRole('button', { name: bouton }))

export const Brouillon: Story = {
  name: 'Cocher sans valider ne filtre pas encore',
  tags: ['interaction'],
  decorators: [aLAdresse('')],
  play: async (scenario) => {
    await ouvrir(scenario)
    await cocher(scenario, 'Collectif')

    await expect(adressesEcrites(scenario.canvas)).toEqual([])
  },
}

export const Validation: Story = {
  name: 'Valider filtre la liste et revient à la première page',
  tags: ['interaction'],
  decorators: [aLAdresse('?page=3&lignes=20')],
  play: async (scenario) => {
    await ouvrir(scenario)
    await cocher(scenario, 'Collectif')
    await cliquerSur(scenario, 'Valider')

    await adresseEcrite(scenario, '?lignes=20&types=collectif')
  },
}

export const Effacement: Story = {
  name: 'Effacer retire le filtre',
  tags: ['interaction'],
  decorators: [aLAdresse('?types=individuel')],
  play: async (scenario) => {
    await ouvrir(scenario)
    await cliquerSur(scenario, 'Effacer')

    await adresseEcrite(scenario, '')
  },
}

const filtreDuStatut = filtreDeChoix({
  titre: 'rdvs',
  cle: 'rdvs',
  choix: { seen: 'Honoré', noshow: 'Absence' },
})

const TypeAvecStatutsAJouter = () => {
  const [avecStatuts, setAvecStatuts] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setAvecStatuts(true)}>
        Ajouter les statuts
      </button>
      <ChoixEnPopover
        titre="Type"
        sections={[
          { filtre: filtreDuType, legende: 'Type' },
          ...(avecStatuts
            ? [{ filtre: filtreDuStatut, legende: 'Statut' }]
            : []),
        ]}
      />
    </>
  )
}

export const SectionAjoutee: Story = {
  name: 'Une section ajoutée en cours de route garde les choix actifs',
  tags: ['interaction'],
  render: () => <TypeAvecStatutsAJouter />,
  decorators: [aLAdresse('?types=individuel,collectif')],
  play: async (scenario) => {
    await cliquerSur(scenario, 'Ajouter les statuts')

    await expect(
      scenario.canvas.getByRole('button', {
        name: 'Type · 2 : Individuel, Collectif',
      }),
    ).toBeVisible()
  },
}
