import { Sort } from '@arckit/resultset'
import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, waitFor } from 'storybook/test'
import { AdresseTemoin, adressesEcrites } from '../temoin'
import { ChoixDuTri } from './ChoixDuTri'

const meta: Meta<typeof ChoixDuTri> = {
  title: 'Librairies/etat-d-url/ChoixDuTri',
  component: ChoixDuTri,
  args: {
    tri: {
      colonnes: ['nom', 'utilisation'],
      parDefaut: Sort('utilisation', 'desc'),
    },
    options: [
      { libelle: 'Les plus utilisés', tri: Sort('utilisation', 'desc') },
      { libelle: 'Nom de A à Z', tri: Sort('nom', 'asc') },
    ],
  },
}

export default meta

type Story = StoryObj<typeof ChoixDuTri>

export const Nominal: Story = { name: 'Tri par défaut' }

export const Choisi: Story = {
  name: 'Tri lu dans l’adresse',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?tri=nom&ordre=asc">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const aLAdresse =
  (adresse: string): Decorator =>
  (Story) => <AdresseTemoin adresse={adresse}>{Story()}</AdresseTemoin>

const adresseEcrite = async ({ canvas }: Scenario, adresse: string) =>
  waitFor(() => expect(adressesEcrites(canvas)).toEqual([adresse]))

const trierPar = ({ canvas, userEvent }: Scenario, tri: string) =>
  userEvent.selectOptions(canvas.getByRole('combobox'), tri)

export const NouveauTri: Story = {
  name: 'Trier réordonne la liste et revient à la première page',
  tags: ['interaction'],
  decorators: [aLAdresse('?page=3')],
  play: async (scenario) => {
    await trierPar(scenario, 'Nom de A à Z')

    await adresseEcrite(scenario, '?tri=nom&ordre=asc')
  },
}

export const SensParDefaut: Story = {
  name: 'Un tri dans le sens par défaut ne s’écrit pas dans l’adresse',
  tags: ['interaction'],
  args: {
    tri: { colonnes: ['nom', 'date'], parDefaut: Sort('date', 'asc') },
    options: [
      { libelle: 'Par date', tri: Sort('date', 'asc') },
      { libelle: 'Nom de A à Z', tri: Sort('nom', 'asc') },
    ],
  },
  decorators: [aLAdresse('')],
  play: async (scenario) => {
    await trierPar(scenario, 'Nom de A à Z')

    await adresseEcrite(scenario, '?tri=nom')
  },
}

export const RetourAuTriParDefaut: Story = {
  name: 'Revenir au tri par défaut l’efface de l’adresse',
  tags: ['interaction'],
  decorators: [aLAdresse('?tri=nom&ordre=asc')],
  play: async (scenario) => {
    await expect(scenario.canvas.getByRole('combobox')).toHaveDisplayValue(
      'Nom de A à Z',
    )
    await trierPar(scenario, 'Les plus utilisés')

    await adresseEcrite(scenario, '')
  },
}
