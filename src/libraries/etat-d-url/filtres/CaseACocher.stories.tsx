import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, waitFor } from 'storybook/test'
import { filtreDeChoixUnique } from '../definition'
import { AdresseTemoin, adressesEcrites } from '../temoin'
import { CaseACocher } from './CaseACocher'

const filtreDeLHistorique = filtreDeChoixUnique({
  titre: 'Historique',
  cle: 'historique',
  choix: { avec: 'Avec les anciens' },
  dansLURL: { avec: '1' },
})

const meta: Meta<typeof CaseACocher> = {
  title: 'Librairies/etat-d-url/CaseACocher',
  component: CaseACocher,
  args: {
    filtre: filtreDeLHistorique,
    valeur: 'avec',
    libelle: 'Avec les anciens',
  },
}

export default meta

type Story = StoryObj<typeof CaseACocher>

export const Decochee: Story = { name: 'Décochée' }

export const Cochee: Story = {
  name: 'Cochée',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?historique=1">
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

const cliquer = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('checkbox', { name: 'Avec les anciens' }))

export const Cocher: Story = {
  name: 'Cocher filtre la liste et revient à la première page',
  tags: ['interaction'],
  decorators: [aLAdresse('?page=2')],
  play: async (scenario) => {
    await cliquer(scenario)

    await adresseEcrite(scenario, '?historique=1')
  },
}

export const Decocher: Story = {
  name: 'Décocher retire le filtre',
  tags: ['interaction'],
  decorators: [aLAdresse('?historique=1')],
  play: async (scenario) => {
    await cliquer(scenario)

    await adresseEcrite(scenario, '')
  },
}
