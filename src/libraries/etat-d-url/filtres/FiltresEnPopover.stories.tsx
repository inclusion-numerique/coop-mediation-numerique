import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, screen } from 'storybook/test'
import { filtreDeChoix } from '../definition'
import { ChoixEnLigne } from './ChoixEnLigne'
import { FiltresEnPopover } from './FiltresEnPopover'

const filtreDuType = filtreDeChoix({
  titre: 'types',
  cle: 'types',
  choix: { individuel: 'Individuel', collectif: 'Collectif' },
})

const meta: Meta<typeof FiltresEnPopover> = {
  title: 'Librairies/etat-d-url/FiltresEnPopover',
  component: FiltresEnPopover,
  args: {
    titre: 'Type',
    filtres: [filtreDuType],
    children: <ChoixEnLigne filtre={filtreDuType} legende="Type" />,
  },
}

export default meta

type Story = StoryObj<typeof FiltresEnPopover>

export const Ferme: Story = { name: 'Fermé' }

export const Actif: Story = {
  name: 'Filtre actif',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?types=individuel">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

export const AvecResume: Story = {
  name: 'Filtre actif résumé',
  args: { resume: (libelles) => libelles.join(', ') },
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

export const FermetureAuClavier: Story = {
  name: 'Fermer avec Échap applique les choix',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Type' }))
    await userEvent.click(
      await screen.findByRole('checkbox', { name: 'Collectif' }),
    )
    await userEvent.keyboard('{Escape}')

    await expect(
      await canvas.findByRole('button', { name: 'Type · 1 : Collectif' }),
    ).toBeVisible()
  },
}

export const NomDuFiltreActif: Story = {
  name: 'Le bouton nomme les choix actifs',
  tags: ['interaction'],
  decorators: AvecResume.decorators ?? [],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: 'Type · 2 : Individuel, Collectif' }),
    ).toBeVisible()
  },
}
