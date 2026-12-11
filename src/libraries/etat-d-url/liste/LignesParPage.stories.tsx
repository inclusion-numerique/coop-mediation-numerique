import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, waitFor } from 'storybook/test'
import { AdresseTemoin, adressesEcrites } from '../temoin'
import { LignesParPage } from './LignesParPage'

const meta: Meta<typeof LignesParPage> = {
  title: 'Librairies/etat-d-url/LignesParPage',
  component: LignesParPage,
  args: { pagination: { lignes: [20, 50, 100], parDefaut: 20 } },
}

export default meta

type Story = StoryObj<typeof LignesParPage>

export const Nominal: Story = { name: 'Nombre par défaut' }

export const Choisi: Story = {
  name: 'Nombre lu dans l’adresse',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?lignes=50">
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

const afficher = ({ canvas, userEvent }: Scenario, lignes: string) =>
  userEvent.selectOptions(canvas.getByRole('combobox'), lignes)

export const PlusDeLignes: Story = {
  name: 'Changer le nombre de lignes revient à la première page',
  tags: ['interaction'],
  decorators: [aLAdresse('?page=3')],
  play: async (scenario) => {
    await afficher(scenario, '50 lignes par page')

    await adresseEcrite(scenario, '?lignes=50')
  },
}

export const RetourAuNombreParDefaut: Story = {
  name: 'Revenir au nombre par défaut l’efface de l’adresse',
  tags: ['interaction'],
  decorators: [aLAdresse('?lignes=50')],
  play: async (scenario) => {
    await afficher(scenario, '20 lignes par page')

    await adresseEcrite(scenario, '')
  },
}
