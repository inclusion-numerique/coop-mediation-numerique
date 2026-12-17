import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, screen, waitFor, within } from 'storybook/test'
import { z } from 'zod'
import { filtreDeRecherche } from '../definition'
import { AdresseTemoin, adressesEcrites } from '../temoin'
import { RechercheEnPopover } from './RechercheEnPopover'

const filtreDesLieux = filtreDeRecherche({
  titre: 'lieux',
  cle: 'lieux',
  schema: z.string(),
})

const lieux = [
  { value: 'mediatheque', label: 'Médiathèque des Exemples' },
  { value: 'tiers-lieu', label: 'Tiers-lieu du Modèle' },
]

const meta: Meta<typeof RechercheEnPopover> = {
  title: 'Librairies/etat-d-url/RechercheEnPopover',
  component: RechercheEnPopover,
  args: {
    titre: 'Lieu',
    filtre: filtreDesLieux,
    libelle: 'Rechercher un lieu',
    placeholder: 'Nom du lieu',
    selection: { singular: 'lieu', plural: 'lieux' },
    choisies: [],
    suggestions: lieux,
    rechercher: async () => ({ success: true, data: lieux }),
  },
}

export default meta

type Story = StoryObj<typeof RechercheEnPopover>

export const Ferme: Story = { name: 'Fermé' }

export const Actif: Story = {
  name: 'Filtre actif',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?lieux=mediatheque">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

export const Ouvert: Story = {
  name: 'Ouvert',
  args: { choisies: lieux },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Lieu' }))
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

export const SuggestionPuisRecherche: Story = {
  name: 'On choisit une suggestion, puis un résultat de recherche',
  tags: ['interaction'],
  args: {
    rechercher: async ({ recherche }) => ({
      success: true,
      data: [
        { value: recherche.toLowerCase(), label: `Résultat pour ${recherche}` },
      ],
    }),
  },
  decorators: [aLAdresse('')],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await userEvent.click(canvas.getByRole('button', { name: 'Lieu' }))
    const champ = await screen.findByPlaceholderText('Nom du lieu')
    await userEvent.click(champ)
    await userEvent.click(
      await screen.findByRole('option', { name: 'Médiathèque des Exemples' }),
    )
    await userEvent.type(champ, 'Port')
    await userEvent.click(
      await screen.findByRole('option', { name: 'Résultat pour Port' }),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Valider' }))

    await adresseEcrite(scenario, '?lieux=mediatheque,port')
  },
}

export const SuggestionsDansLaFenetre: Story = {
  name: 'Les suggestions s’affichent dans la fenêtre, sous leur champ',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Lieu' }))
    const champ = await screen.findByPlaceholderText('Nom du lieu')
    await userEvent.click(champ)
    const liste = await within(
      screen.getByRole('dialog', { name: 'Lieu' }),
    ).findByRole('listbox')

    await waitFor(() =>
      expect(
        liste.getBoundingClientRect().top -
          champ.getBoundingClientRect().bottom,
      ).toBeLessThan(24),
    )
  },
}

export const SuggestionsEntieres: Story = {
  name: 'Les suggestions dépassent de la fenêtre sans être coupées',
  tags: ['interaction'],
  args: {
    suggestions: [...lieux, ...lieux].map(({ label }, rang) => ({
      value: `${rang}`,
      label,
    })),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Lieu' }))
    await userEvent.click(await screen.findByPlaceholderText('Nom du lieu'))
    const derniere = (await screen.findAllByRole('option')).at(-1)
    const { left, bottom } = derniere?.getBoundingClientRect() ?? new DOMRect()

    await expect(
      document.elementFromPoint(left + 20, bottom - 10)?.closest('li'),
    ).toBe(derniere)
  },
}
