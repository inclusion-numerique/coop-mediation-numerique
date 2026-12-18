import { prismaClient } from '@/configuration/prisma'
import {
  CoordinateurId,
  coordinateurEstVierge,
  cycleDeVie,
  dispositifDe,
  estEnPoste,
  jalon,
  MediateurId,
  mediateurEstVierge,
  nomAffiche,
  rattachements,
  statutDe,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import { enPosteSelect } from '@/features/utilisateurs/implementations/prisma/conseiller-numerique-en-poste.where'
import { identiteToDomain } from '@/features/utilisateurs/implementations/prisma/identite.transfer'
import type { Prisma } from '@/generated/prisma/client'
import { Siret } from '@/libraries/insee'
import { telephoneEnregistrable } from '@/libraries/telephone'
import { roleLu } from '../../../../implementations/prisma/role.transfer'
import type { FicheUtilisateur } from '../../domain'

const ficheSelect = {
  id: true,
  firstName: true,
  lastName: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  siret: true,
  created: true,
  inscriptionValidee: true,
  deleted: true,
  lastLogin: true,
  lastSeen: true,
  mediateur: {
    select: {
      id: true,
      creation: true,
      modification: true,
      isVisible: true,
      beneficiairesCount: true,
      activitesCount: true,
      derniereCreationActivite: true,
      derniereCreationBeneficiaire: true,
      _count: {
        select: { enActivite: true, activites: true, beneficiaires: true },
      },
      coordinations: {
        where: { suppression: null },
        select: {
          coordinateur: {
            select: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      },
    },
  },
  coordinateur: {
    select: {
      id: true,
      creation: true,
      modification: true,
      derniereCreationActivite: true,
      _count: {
        select: {
          mediateursCoordonnes: { where: { suppression: null } },
          ActiviteCoordination: true,
          invitations: { where: { acceptee: null, refusee: null } },
        },
      },
    },
  },
  accounts: { select: { provider: true, providerAccountId: true } },
  sessions: { select: { expires: true }, orderBy: { expires: 'desc' } },
  mutations: {
    select: { nom: true, timestamp: true },
    orderBy: { timestamp: 'desc' },
  },
  personneMain: { select: enPosteSelect },
} satisfies Prisma.UserSelect

type FicheRow = Prisma.UserGetPayload<{ select: typeof ficheSelect }>

const activiteDe = (
  row: FicheRow,
  derniereVisite: ReturnType<typeof jalon>,
) => ({
  rattachements: rattachements(
    row.mediateur === null
      ? null
      : {
          derniereActivite: jalon(row.mediateur.derniereCreationActivite),
          dernierBeneficiaire: jalon(
            row.mediateur.derniereCreationBeneficiaire,
          ),
        },
    row.coordinateur === null
      ? null
      : {
          aUneEquipe: row.coordinateur._count.mediateursCoordonnes > 0,
          aCoordonne: row.coordinateur.derniereCreationActivite !== null,
        },
  ),
  derniereVisite,
})

const rattachementDuMediateur = (mediateur: FicheRow['mediateur']) =>
  mediateur === null
    ? null
    : {
        id: MediateurId(mediateur.id),
        creeLe: mediateur.creation,
        modifieLe: mediateur.modification,
        beneficiaires: mediateur.beneficiairesCount,
        activites: mediateur.activitesCount,
        lieuxActivite: mediateur._count.enActivite,
        visible: mediateur.isVisible,
        retirable: mediateurEstVierge({
          activites: mediateur._count.activites > 0,
          beneficiaires: mediateur._count.beneficiaires > 0,
        }),
        coordinations: mediateur.coordinations.map(({ coordinateur }) => ({
          coordinateurUtilisateurId: UtilisateurId(coordinateur.user.id),
          nom: nomAffiche(identiteToDomain(coordinateur.user)),
        })),
      }

const rattachementDuCoordinateur = (coordinateur: FicheRow['coordinateur']) =>
  coordinateur === null
    ? null
    : {
        id: CoordinateurId(coordinateur.id),
        creeLe: coordinateur.creation,
        modifieLe: coordinateur.modification,
        mediateursCoordonnes: coordinateur._count.mediateursCoordonnes,
        retirable: coordinateurEstVierge({
          equipe: coordinateur._count.mediateursCoordonnes > 0,
          activitesCoordination: coordinateur._count.ActiviteCoordination > 0,
          invitationsEnAttente: coordinateur._count.invitations > 0,
        }),
      }

const historiqueDe = (row: FicheRow) => ({
  liaisons: row.accounts.map(({ provider, providerAccountId }) => ({
    fournisseur: provider,
    identifiant: providerAccountId,
  })),
  sessions: row.sessions.map(({ expires }) => ({
    libelle: 'Session',
    le: expires,
  })),
  mutations: row.mutations.map(({ nom, timestamp }) => ({
    libelle: nom,
    le: timestamp,
  })),
})

const versFiche = (row: FicheRow, maintenant: Date): FicheUtilisateur => {
  const role = roleLu(row.role)
  const derniereVisite = jalon(row.lastSeen)
  const identite = identiteToDomain(row)
  const cycle = cycleDeVie({
    creeLe: row.created,
    inscritLe: row.inscriptionValidee,
    supprimeLe: row.deleted,
  })

  return {
    id: UtilisateurId(row.id),
    nomAffiche: nomAffiche(identite),
    prenom: identite.prenom,
    nom: identite.nom,
    courriel: identite.courriel,
    telephone: telephoneEnregistrable(row.phone),
    role,
    dispositif: dispositifDe(estEnPoste(row.personneMain)),
    siret: Siret.safe(row.siret ?? ''),
    creeLe: row.created,
    cycle,
    derniereConnexion: jalon(row.lastLogin),
    derniereVisite,
    statut: statutDe(
      {
        role,
        cycle,
        activite: activiteDe(row, derniereVisite),
      },
      maintenant,
    ),
    rattachements: rattachements(
      rattachementDuMediateur(row.mediateur),
      rattachementDuCoordinateur(row.coordinateur),
    ),
    ...historiqueDe(row),
  }
}

export const ficheUtilisateur = async ({
  utilisateurId,
  maintenant,
}: {
  readonly utilisateurId: UtilisateurId
  readonly maintenant: Date
}): Promise<FicheUtilisateur | null> => {
  const row = await prismaClient.user.findUnique({
    where: { id: utilisateurId },
    select: ficheSelect,
  })

  return row === null ? null : versFiche(row, maintenant)
}
