import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import {
  AdresseCourriel,
  NomAffiche,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import { ServerActionSuccess } from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { RECHERCHER_DES_COMPTES_A_FUSIONNER_ACTION_KEY } from '../../action/rechercher-des-comptes-a-fusionner.key'
import type { CompteTrouve } from '../../domain'
import { ChoixDuCompteAFusionner } from './ChoixDuCompteAFusionner.slot'

const cibleId = '00000000-0000-4000-8000-000000000052'

const CHARGEMENT = { timeout: 10_000 }

const camille: CompteTrouve = {
  id: UtilisateurId('00000000-0000-4000-8000-000000000051'),
  nom: NomAffiche('Camille Ancien'),
  courriel: AdresseCourriel('camille.ancien@example.com'),
  etat: { _tag: 'supprime', depuis: new Date('2026-03-02T10:00:00.000Z') },
}

const dominique: CompteTrouve = {
  id: UtilisateurId('00000000-0000-4000-8000-000000000053'),
  nom: NomAffiche('Dominique Exemple'),
  courriel: AdresseCourriel('dominique.exemple@example.com'),
  etat: { _tag: 'actif' },
}

const quiTrouve =
  (comptes: readonly CompteTrouve[]): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={RECHERCHER_DES_COMPTES_A_FUSIONNER_ACTION_KEY}
      reponse={ServerActionSuccess(comptes)}
    >
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof ChoixDuCompteAFusionner> = {
  title: 'Slots/Utilisateurs/Choisir le compte à fusionner',
  component: ChoixDuCompteAFusionner,
  tags: ['interaction'],
  args: { cibleId, compteChoisi: null },
  decorators: [quiTrouve([camille, dominique])],
}

export default meta

type Story = StoryObj<typeof ChoixDuCompteAFusionner>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const champ = ({ canvas }: Scenario) =>
  canvas.getByRole('combobox', { name: 'Compte à fusionner' })

const rechercher = async (scenario: Scenario, recherche: string) => {
  await waitFor(() => expect(champ(scenario)).toBeEnabled(), CHARGEMENT)
  await scenario.userEvent.type(champ(scenario), recherche)
}

export const RechercheTropCourte: Story = {
  name: 'Une seule lettre ne lance pas de recherche',
  play: async (scenario) => {
    await rechercher(scenario, 'C')

    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Recherche: Story = {
  name: 'La recherche écarte le compte qui reçoit la fusion',
  play: async (scenario) => {
    await rechercher(scenario, 'Ca')

    await screen.findByRole('option', { name: /Camille Ancien/ })
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { recherche: 'Ca', cibleId },
      ]),
    )
  },
}

export const CompteSupprime: Story = {
  name: 'Un compte déjà supprimé est signalé parmi les résultats',
  play: async (scenario) => {
    await rechercher(scenario, 'Ca')

    await expect(
      await screen.findByRole('option', { name: /Camille Ancien/ }),
    ).toHaveTextContent(/Supprimé le 02.03.2026/)
  },
}

export const Choix: Story = {
  name: 'Choisir un compte remplit le champ avec son nom et son courriel',
  play: async (scenario) => {
    await rechercher(scenario, 'Do')
    await scenario.userEvent.click(
      await screen.findByRole('option', { name: /Dominique Exemple/ }),
    )

    await waitFor(() =>
      expect(champ(scenario)).toHaveValue(
        'Dominique Exemple (dominique.exemple@example.com)',
      ),
    )
  },
}
