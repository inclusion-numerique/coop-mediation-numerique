import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { filtreDeChoix } from '../definition'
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
