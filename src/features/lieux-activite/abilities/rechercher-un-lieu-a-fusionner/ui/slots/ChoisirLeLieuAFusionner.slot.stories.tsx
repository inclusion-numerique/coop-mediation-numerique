import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import {
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { RECHERCHER_UN_LIEU_A_FUSIONNER_ACTION_KEY } from '../../action/rechercher-un-lieu-a-fusionner.key'
import { ChoisirLeLieuAFusionner } from './ChoisirLeLieuAFusionner.slot'

const mediatheque = {
  id: '00000000-0000-4000-8000-000000000001',
  nom: 'Médiathèque Exemple',
  adresse: '12 rue de la Paix',
  commune: 'Reims',
  codePostal: '51100',
}

const annexe = {
  ...mediatheque,
  id: '00000000-0000-4000-8000-000000000002',
  nom: 'Médiathèque Annexe',
}

const quiTrouve =
  (
    structures: readonly (typeof mediatheque)[],
    matchesCount: number,
  ): Decorator =>
  (Story) => {
    const reponse: ServerActionResult<
      { structures: readonly (typeof mediatheque)[]; matchesCount: number },
      never
    > = ServerActionSuccess({ structures, matchesCount })

    return (
      <ActionTemoin
        bind={RECHERCHER_UN_LIEU_A_FUSIONNER_ACTION_KEY}
        reponse={reponse}
      >
        {Story()}
      </ActionTemoin>
    )
  }

const meta: Meta<typeof ChoisirLeLieuAFusionner> = {
  title: 'Slots/Lieux d’activité/Choisir le lieu à fusionner',
  component: ChoisirLeLieuAFusionner,
  tags: ['interaction'],
  args: { structureId: mediatheque.id },
}

export default meta

type Story = StoryObj<typeof ChoisirLeLieuAFusionner>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const rechercher = async ({ canvas, userEvent }: Scenario, texte: string) => {
  const champ = await canvas.findByRole('combobox', {}, { timeout: 5000 })
  await waitFor(() => expect(champ).toBeEnabled())
  await userEvent.type(canvas.getByRole('combobox'), texte)
}

export const LieuChoisi: Story = {
  name: 'Le lieu choisi remplit le champ',
  decorators: [quiTrouve([annexe], 1)],
  play: async (scenario) => {
    await rechercher(scenario, 'Média')
    await scenario.userEvent.click(
      await screen.findByRole('option', { name: /Médiathèque Annexe/ }),
    )

    await waitFor(() =>
      expect(scenario.canvas.getByRole('combobox')).toHaveValue(
        'Médiathèque Annexe',
      ),
    )
  },
}

export const LieuLuiMeme: Story = {
  name: 'Un lieu ne se propose pas à sa propre fusion',
  decorators: [quiTrouve([mediatheque, annexe], 2)],
  play: async (scenario) => {
    await rechercher(scenario, 'Média')
    await screen.findByRole('option', { name: /Médiathèque Annexe/ })

    await expect(
      screen.queryByRole('option', { name: /Médiathèque Exemple/ }),
    ).not.toBeInTheDocument()
  },
}

export const RechercheTropCourte: Story = {
  name: 'Deux lettres ne suffisent pas à chercher',
  decorators: [quiTrouve([annexe], 1)],
  play: async (scenario) => {
    await rechercher(scenario, 'Mé')
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
    await rechercher(scenario, 'd')

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([{ recherche: 'Méd' }]),
    )
  },
}

export const AucunResultat: Story = {
  name: 'Une recherche sans résultat le dit',
  decorators: [quiTrouve([], 0)],
  play: async (scenario) => {
    await rechercher(scenario, 'Introuvable')

    await screen.findByText('Aucun lieu ne correspond à votre recherche.', {
      ignore: '[role="status"]',
    })
  },
}

export const ResultatsTronques: Story = {
  name: 'Trop de résultats invitent à préciser la recherche',
  decorators: [quiTrouve([annexe], 8)],
  play: async (scenario) => {
    await rechercher(scenario, 'Média')

    await screen.findByText(/7 structures ne sont pas affichées/)
  },
}
