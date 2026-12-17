import { Page, PageSize } from '@arckit/resultset'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  AdresseCourriel,
  type CoordinateurDeLaLigne,
  Dispositif,
  JAMAIS,
  jalon,
  type LigneUtilisateur,
  type MediateurDeLaLigne,
  NomAffiche,
  NomEmployeuse,
  RoleUtilisateur,
  rattachements,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import { rechercheLibre } from '@/libraries/etat-d-url'
import { useFiltre } from '@/libraries/etat-d-url/filtres'
import { CodeInsee } from '@/libraries/insee'
import type { UtilisateursTrouves } from '../../domain'
import { liensDeLaListe } from '../presenters/liste-des-utilisateurs.presenter'
import { UtilisateursPage } from './UtilisateursPage'

const mediateur: MediateurDeLaLigne = {
  derniereActivite: jalon(new Date('2026-06-10T10:00:00.000Z')),
  dernierBeneficiaire: jalon(new Date('2026-06-10T10:00:00.000Z')),
  accompagnements: 1240,
  beneficiaires: 86,
  lieuxActivite: 3,
}

const coordinateur: CoordinateurDeLaLigne = {
  aCoordonne: true,
  mediateursCoordonnes: 12,
}

const utilisateurs: readonly LigneUtilisateur[] = [
  {
    id: UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e01'),
    nomAffiche: NomAffiche('Camille Exemple'),
    prenom: null,
    nom: null,
    courriel: AdresseCourriel('camille.exemple@example.com'),
    role: RoleUtilisateur('User'),
    creeLe: new Date('2026-01-12T10:00:00.000Z'),
    derniereConnexion: jalon(new Date('2026-06-12T10:00:00.000Z')),
    derniereVisite: jalon(new Date('2026-06-14T10:00:00.000Z')),
    statut: { _tag: 'Actif' },
    rattachements: rattachements(mediateur, coordinateur),
    dispositif: Dispositif('ConseillerNumerique'),
    employeuse: {
      nom: NomEmployeuse('Médiathèque fictive'),
      codeInsee: CodeInsee('18033'),
    },
  },
  {
    id: UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e02'),
    nomAffiche: NomAffiche('Dominique Exemple'),
    prenom: null,
    nom: null,
    courriel: AdresseCourriel('dominique.exemple@example.com'),
    role: RoleUtilisateur('User'),
    creeLe: new Date('2026-04-02T10:00:00.000Z'),
    derniereConnexion: JAMAIS,
    derniereVisite: JAMAIS,
    statut: { _tag: 'InscriptionEnCours', palier: 60 },
    rattachements: { _tag: 'aucun' },
    dispositif: Dispositif('HorsDispositif'),
    employeuse: null,
  },
  {
    id: UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e03'),
    nomAffiche: NomAffiche('Administration Exemple'),
    prenom: null,
    nom: null,
    courriel: AdresseCourriel('administration@example.com'),
    role: RoleUtilisateur('Admin'),
    creeLe: new Date('2025-09-01T10:00:00.000Z'),
    derniereConnexion: jalon(new Date('2026-06-15T08:00:00.000Z')),
    derniereVisite: jalon(new Date('2026-06-15T08:30:00.000Z')),
    statut: { _tag: 'Administrateur' },
    rattachements: { _tag: 'aucun' },
    dispositif: Dispositif('HorsDispositif'),
    employeuse: null,
  },
]

const trouves = (items: readonly LigneUtilisateur[]): UtilisateursTrouves => ({
  items: [...items],
  totalItems: items.length,
  totalCount: utilisateurs.length,
  currentPage: Page(1),
  pageSize: PageSize(100),
})

const meta: Meta<typeof UtilisateursPage> = {
  title: 'Pages/Utilisateurs/Liste des utilisateurs',
  component: UtilisateursPage,
  parameters: {
    nextjs: { navigation: { pathname: '/administration/utilisateurs' } },
  },
  args: {
    barreDeFiltres: (decompte) => (
      <div className="fr-flex fr-justify-content-space-between fr-mb-4v">
        <p className="fr-mb-0">Barre de filtres</p>
        {decompte}
      </div>
    ),
    actions: <button type="button">Exporter</button>,
  },
}

export default meta

type Story = StoryObj<typeof UtilisateursPage>

export const AvecUtilisateurs: Story = {
  name: 'Avec utilisateurs',
  args: {
    trouves: trouves(utilisateurs),
    liens: liensDeLaListe({}, trouves(utilisateurs)),
  },
}

export const AucunResultat: Story = {
  name: 'Aucun résultat',
  args: {
    trouves: trouves([]),
    liens: liensDeLaListe({ recherche: 'zzz' }, trouves([])),
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const RechercheRetenue = () => {
  const [{ recherche }] = useFiltre(rechercheLibre.parametres)

  return <output aria-label="Recherche retenue">{recherche}</output>
}

const rechercher = async (
  { canvas, userEvent }: Scenario,
  recherche: string,
) => {
  await userEvent.type(
    await canvas.findByRole('searchbox', { name: 'Rechercher un utilisateur' }),
    recherche,
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Rechercher' }))
}

export const Recherche: Story = {
  name: 'La recherche validée filtre la liste, sans les espaces de trop',
  tags: ['interaction'],
  args: {
    trouves: trouves(utilisateurs),
    liens: liensDeLaListe({}, trouves(utilisateurs)),
  },
  decorators: [
    (Story) => (
      <>
        {Story()}
        <RechercheRetenue />
      </>
    ),
  ],
  play: async (scenario) => {
    await rechercher(scenario, ' camille ')

    await waitFor(() =>
      expect(
        scenario.canvas.getByLabelText('Recherche retenue').textContent,
      ).toBe('camille'),
    )
  },
}
