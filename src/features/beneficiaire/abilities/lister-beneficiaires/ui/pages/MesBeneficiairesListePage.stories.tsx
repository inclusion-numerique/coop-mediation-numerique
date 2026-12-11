import { Page, PageSize, type Paginated } from '@arckit/resultset'
import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import { SUPPRIMER_DES_BENEFICIAIRES_KEY } from '@/features/beneficiaire/abilities/lister-beneficiaires/action/supprimer-des-beneficiaires.key'
import type { BeneficiaireListItem } from '@/features/beneficiaire/abilities/lister-beneficiaires/domain/liste-des-beneficiaires'
import { presentMesBeneficiaires } from '@/features/beneficiaire/abilities/lister-beneficiaires/ui/presenters/lister-beneficiaires.presenter'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { Genre } from '@/features/beneficiaire/domain/genre'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { StatutSocial } from '@/features/beneficiaire/domain/statut-social'
import { TrancheAge } from '@/features/beneficiaire/domain/tranche-age'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { liensDeLaListe } from '../filtres/liste-des-beneficiaires.filtre'
import { MesBeneficiairesListePage } from './MesBeneficiairesListePage'

const baseId = '00000000-0000-0000-0000-0000000000'

const beneficiaireListItem = (
  overrides: Partial<{
    index: number
    prenom: string
    nom: string
    anneeNaissance: number | null
    accompagnementsCount: number
  }> = {},
): BeneficiaireListItem => {
  const index = overrides.index ?? 1
  return {
    id: BeneficiaireId(`${baseId}${index.toString().padStart(2, '0')}`),
    mediateurId: MediateurId('00000000-0000-0000-0000-0000000000aa'),
    prenom: Prenom(overrides.prenom ?? 'Jean'),
    nom: Nom(overrides.nom ?? 'Dupont'),
    telephone: null,
    email: null,
    anneeNaissance:
      overrides.anneeNaissance === null
        ? null
        : AnneeNaissance(new Date('2026-06-15T12:00:00.000Z'))(
            overrides.anneeNaissance ?? 1990,
          ),
    trancheAge: TrancheAge(null),
    genre: Genre(null),
    statutSocial: StatutSocial(null),
    communeResidence: null,
    creation: new Date('2024-01-01T00:00:00.000Z'),
    accompagnementsCount: overrides.accompagnementsCount ?? 0,
    notes: null,
  }
}

const paginated = (
  items: BeneficiaireListItem[],
  totalItems: number,
): Paginated<BeneficiaireListItem> => ({
  items,
  totalItems,
  currentPage: Page(1),
  pageSize: PageSize(20),
})

const items = [
  beneficiaireListItem({
    index: 1,
    prenom: 'Ada',
    nom: 'Lovelace',
    anneeNaissance: 1990,
    accompagnementsCount: 3,
  }),
  beneficiaireListItem({
    index: 2,
    prenom: 'Alan',
    nom: 'Turing',
    anneeNaissance: 1985,
    accompagnementsCount: 0,
  }),
  beneficiaireListItem({
    index: 3,
    prenom: 'Grace',
    nom: 'Hopper',
    anneeNaissance: null,
    accompagnementsCount: 12,
  }),
]

const supprimerBeneficiaires = async () => ({
  success: true as const,
  data: undefined,
})

const meta: Meta<typeof MesBeneficiairesListePage> = {
  title: 'Mes bénéficiaires/Liste',
  component: MesBeneficiairesListePage,
  decorators: [
    (Story) => {
      provide(SUPPRIMER_DES_BENEFICIAIRES_KEY, supprimerBeneficiaires)
      return <div className="fr-container fr-py-4v">{Story()}</div>
    },
  ],
}

export default meta

type Story = StoryObj<typeof MesBeneficiairesListePage>

export const AvecBeneficiaires: Story = {
  name: 'Avec bénéficiaires',
  args: {
    view: presentMesBeneficiaires(paginated(items, 42)),
    liens: liensDeLaListe({}, paginated(items, 42)),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('Lovelace')).toBeInTheDocument()
    await expect(canvas.getByText('42 bénéficiaires')).toBeInTheDocument()
  },
}

export const AucunResultat: Story = {
  name: 'Aucun résultat',
  args: {
    view: presentMesBeneficiaires(paginated([], 0), 'zzz'),
    liens: liensDeLaListe({ recherche: 'zzz' }, paginated([], 0)),
  },
}

export const Vide: Story = {
  name: 'Vide',
  args: {
    view: presentMesBeneficiaires(paginated([], 0)),
    liens: liensDeLaListe({}, paginated([], 0)),
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const troisBeneficiaires = AvecBeneficiaires.args ?? {}

const quiRepond =
  (
    reponse: ServerActionResult<unknown, 'AucunBeneficiaireValide'>,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={SUPPRIMER_DES_BENEFICIAIRES_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const suppressionReussie = quiRepond(ServerActionSuccess(undefined))

const choisir = ({ canvas, userEvent }: Scenario, nom: string) =>
  userEvent.click(canvas.getByRole('checkbox', { name: nom }))

const modalePrete = () =>
  waitFor(() =>
    expect(
      document.querySelector('#delete-bulk-beneficiaires'),
    ).toHaveAttribute('data-fr-js-modal'),
  )

const ouvrirLaSuppression = async ({ canvas, userEvent }: Scenario) => {
  await modalePrete()
  await userEvent.click(canvas.getByRole('button', { name: 'Supprimer' }))
  return canvas.findByRole('dialog')
}

const confirmer = async ({ canvas, userEvent }: Scenario) =>
  userEvent.click(
    within(canvas.getByRole('dialog')).getByRole('button', {
      name: 'Supprimer',
    }),
  )

export const ToutSelectionner: Story = {
  name: 'Tout sélectionner, puis en retirer un, laisse une sélection partielle',
  tags: ['interaction'],
  args: troisBeneficiaires,
  play: async (scenario) => {
    await choisir(scenario, 'Tout sélectionner')
    await scenario.canvas.findByText(/3 bénéficiaires sélectionnés$/)
    await choisir(scenario, 'Sélectionner Alan Turing')

    await scenario.canvas.findByText(/2 bénéficiaires sélectionnés$/)
    await expect(
      scenario.canvas.getByRole('checkbox', { name: 'Tout sélectionner' }),
    ).toBePartiallyChecked()
  },
}

export const SuppressionGroupee: Story = {
  name: 'Confirmer supprime les bénéficiaires choisis et vide la sélection',
  tags: ['interaction'],
  args: troisBeneficiaires,
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await choisir(scenario, 'Sélectionner Ada Lovelace')
    await choisir(scenario, 'Sélectionner Grace Hopper')
    await ouvrirLaSuppression(scenario)
    await confirmer(scenario)

    await scenario.canvas.findByText('2 bénéficiaires supprimés')
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      { ids: [`${baseId}01`, `${baseId}03`] },
    ])
    await expect(
      scenario.canvas.getByRole('checkbox', {
        name: 'Sélectionner Ada Lovelace',
      }),
    ).not.toBeChecked()
  },
}

export const SuppressionAnnulee: Story = {
  name: 'Annuler ne supprime rien et garde la sélection',
  tags: ['interaction'],
  args: troisBeneficiaires,
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await choisir(scenario, 'Sélectionner Ada Lovelace')
    await ouvrirLaSuppression(scenario)
    await scenario.userEvent.click(
      scenario.canvas.getByRole('button', { name: 'Annuler' }),
    )

    await waitFor(() =>
      expect(scenario.canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
    await expect(
      scenario.canvas.getByText(/1 bénéficiaire sélectionné$/),
    ).toBeVisible()
  },
}

export const SuppressionRefusee: Story = {
  name: 'Un refus s’explique et laisse la modale ouverte',
  tags: ['interaction'],
  args: troisBeneficiaires,
  decorators: [quiRepond(ServerActionError('AucunBeneficiaireValide'))],
  play: async (scenario) => {
    await choisir(scenario, 'Sélectionner Ada Lovelace')
    await ouvrirLaSuppression(scenario)
    await confirmer(scenario)

    await scenario.canvas.findByText('Aucun bénéficiaire valide')
    await expect(scenario.canvas.getByRole('dialog')).toBeVisible()
  },
}

export const MenuDOptions: Story = {
  name: 'Cliquer en dehors referme le menu d’options',
  tags: ['interaction'],
  args: troisBeneficiaires,
  play: async ({ canvas, userEvent }) => {
    const bouton = canvas.getByRole('button', { name: 'Plus d’options' })
    await waitFor(async () => {
      await userEvent.click(bouton)
      await expect(bouton).toHaveAttribute('aria-expanded', 'true')
    })
    await userEvent.click(canvas.getByText('42 bénéficiaires'))

    await waitFor(() =>
      expect(bouton).toHaveAttribute('aria-expanded', 'false'),
    )
  },
}
