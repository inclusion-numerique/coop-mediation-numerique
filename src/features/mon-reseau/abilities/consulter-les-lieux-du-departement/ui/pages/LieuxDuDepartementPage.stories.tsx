import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import { NomDepartement } from '@/libraries/departement'
import { CodeDepartement } from '@/libraries/insee'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { RECHERCHER_DES_COMMUNES_DU_RESEAU_KEY } from '../../../../action/rechercher-des-communes-du-reseau.key'
import { barreDuReseau } from '../../../../ui/presenters/barre-du-reseau.presenter'
import { hrefDesLieux } from '../../../../ui/presenters/liens.presenter'
import {
  criteresDesLieuxDuReseau,
  filtresDesLieuxDuReseau,
  pagesDesLieuxDuReseau,
} from '../filtres/lieux-du-reseau.filtre'
import LieuxDuDepartementPage from './LieuxDuDepartementPage'

const departement = {
  code: CodeDepartement('69'),
  nom: NomDepartement('Rhône'),
}

const etatDeLaPage = (
  parametres: Record<string, string>,
  totalItems: number,
) => {
  const adresse = { chemin: hrefDesLieux(departement.code), parametres }
  return {
    departement,
    criteres: criteresDesLieuxDuReseau(parametres),
    lieux: { totalItems },
    barre: barreDuReseau({
      filtres: filtresDesLieuxDuReseau,
      adresse,
      communes: [
        { value: '69123', label: 'Lyon' },
        { value: '69266', label: 'Villeurbanne' },
      ],
    }),
    pages: pagesDesLieuxDuReseau(adresse, {
      totalItems,
      currentPage: 1,
      pageSize: 20,
    }),
  }
}

const Lieu = ({ nom, adresse }: { nom: string; adresse: string }) => (
  <article className="fr-border-bottom fr-p-4v">
    <p className="fr-text--bold fr-mb-1v">{nom}</p>
    <p className="fr-text--sm fr-mb-0">{adresse}</p>
  </article>
)

const lieux = (
  <>
    <Lieu nom="Médiathèque fictive" adresse="1 rue de l’Exemple, 69001 Lyon" />
    <Lieu
      nom="Maison France services fictive"
      adresse="2 rue de l’Exemple, 69100 Villeurbanne"
    />
  </>
)

const meta: Meta<typeof LieuxDuDepartementPage> = {
  title: 'Pages/Mon réseau/Annuaire des lieux',
  component: LieuxDuDepartementPage,
  decorators: [
    (Story) => {
      provide(RECHERCHER_DES_COMMUNES_DU_RESEAU_KEY, async () => ({
        success: true as const,
        data: [],
      }))
      return <Story />
    },
  ],
}

export default meta

type Story = StoryObj<typeof LieuxDuDepartementPage>

export const AvecLieux: Story = {
  name: 'Avec des lieux',
  args: { ...etatDeLaPage({}, 42), listeDesLieux: lieux },
}

export const Filtre: Story = {
  name: 'Filtré par commune',
  args: { ...etatDeLaPage({ communes: '69123' }, 2), listeDesLieux: lieux },
}

export const AucunResultat: Story = {
  name: 'Aucun résultat',
  args: { ...etatDeLaPage({ communes: '69123' }, 0), listeDesLieux: null },
}

export const Vide: Story = {
  name: 'Aucun lieu référencé',
  args: { ...etatDeLaPage({}, 0), listeDesLieux: null },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiTrouve =
  (
    reponse: ServerActionResult<
      readonly { readonly value: string; readonly label: string }[]
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={RECHERCHER_DES_COMMUNES_DU_RESEAU_KEY}
      reponse={reponse}
    >
      {Story()}
    </ActionTemoin>
  )

const ouvrirLeFiltre = async ({ canvas, userEvent }: Scenario) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Commune' }))
  return screen.findByRole('combobox', { name: 'Filtrer par commune' })
}

const chercher = async (scenario: Scenario, recherche: string) =>
  scenario.userEvent.type(await ouvrirLeFiltre(scenario), recherche)

export const CommuneTrouvee: Story = {
  name: 'Une commune recherchée puis choisie filtre la liste',
  tags: ['interaction'],
  args: { ...etatDeLaPage({}, 42), listeDesLieux: lieux },
  decorators: [
    quiTrouve(ServerActionSuccess([{ value: '69029', label: 'Bron · 69500' }])),
  ],
  play: async (scenario) => {
    await chercher(scenario, 'bron')
    await scenario.userEvent.click(
      await screen.findByRole('option', { name: 'Bron · 69500' }),
    )
    await scenario.userEvent.click(
      screen.getByRole('button', { name: 'Valider' }),
    )

    await scenario.canvas.findByRole('button', { name: 'Commune · 1' })
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toContainEqual({
        recherche: 'bron',
      }),
    )
  },
}

export const RechercheTropCourte: Story = {
  name: 'Un seul caractère ne lance pas de recherche',
  tags: ['interaction'],
  args: { ...etatDeLaPage({}, 42), listeDesLieux: lieux },
  decorators: [quiTrouve(ServerActionSuccess([]))],
  play: async (scenario) => {
    await chercher(scenario, 'b')

    await screen.findByText('Saisissez au moins 2 caractères', {
      selector: '.fr-text-mention--grey',
    })
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const RechercheRefusee: Story = {
  name: 'Une recherche refusée se signale et garde la saisie',
  tags: ['interaction'],
  args: { ...etatDeLaPage({}, 42), listeDesLieux: lieux },
  decorators: [quiTrouve(ServerActionError('NonConnecte'))],
  play: async (scenario) => {
    await chercher(scenario, 'bron')

    await screen.findByText('La recherche est indisponible, réessayez', {
      selector: '.fr-text-mention--grey',
    })
    await expect(
      screen.getByRole('combobox', { name: 'Filtrer par commune' }),
    ).toHaveValue('bron')
  },
}
