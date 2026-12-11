import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, waitFor } from 'storybook/test'
import { filtreDeChoix } from '../definition'
import { AdresseTemoin, adressesEcrites } from '../temoin'
import { BoutonDeChoix } from './BoutonDeChoix'

const filtreDuType = filtreDeChoix({
  titre: 'types',
  cle: 'types',
  choix: { individuel: 'Individuel', collectif: 'Collectif' },
})

const meta: Meta<typeof BoutonDeChoix> = {
  title: 'Librairies/etat-d-url/BoutonDeChoix',
  component: BoutonDeChoix,
  args: { filtre: filtreDuType, valeur: 'individuel', children: 'Individuel' },
}

export default meta

type Story = StoryObj<typeof BoutonDeChoix>

export const Inactif: Story = { name: 'Non choisi' }

export const Actif: Story = {
  name: 'Choisi',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?types=individuel">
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
  userEvent.click(canvas.getByRole('button', { name: 'Collectif' }))

export const AjoutDUnChoix: Story = {
  name: 'Choisir ajoute la valeur aux choix et revient à la première page',
  tags: ['interaction'],
  args: { valeur: 'collectif', children: 'Collectif' },
  decorators: [aLAdresse('?types=individuel&page=2')],
  play: async (scenario) => {
    await cliquer(scenario)

    await adresseEcrite(scenario, '?types=individuel,collectif')
  },
}

export const RetraitDUnChoix: Story = {
  name: 'Cliquer sur un choix actif le retire',
  tags: ['interaction'],
  args: { valeur: 'collectif', children: 'Collectif' },
  decorators: [aLAdresse('?types=individuel,collectif')],
  play: async (scenario) => {
    await cliquer(scenario)

    await adresseEcrite(scenario, '?types=individuel')
  },
}
