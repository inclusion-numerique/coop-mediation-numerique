import { prismaClient } from '@/configuration/prisma'
import {
  AdresseCourriel,
  CoordinateurId,
  MediateurId,
  type UtilisateurId,
} from '@/features/utilisateurs/domain'
import type { Prisma } from '@/generated/prisma/client'
import { roleLu } from '../../../../implementations/prisma/role.transfer'
import {
  AffectationId,
  type CompteAFusionner,
  CompteRdvId,
  CourrielInvite,
  EmployeuseId,
  type EtatDuPartage,
  type Invitation,
  type LienDEquipe,
  LienDEquipeId,
  LieuId,
  OccupationId,
  type PersonneDeLEntrepot,
  PersonneId,
  PosteId,
  PresenceId,
  SourceDAffectation,
} from '../../domain'

const etatDuPartage = (
  partage: { readonly deleted: Date | null } | null,
): EtatDuPartage => {
  if (partage === null) {
    return { _tag: 'SansPartage' }
  }
  return partage.deleted === null
    ? { _tag: 'Partage' }
    : { _tag: 'PartageRevoque' }
}

const compteSelect = {
  email: true,
  role: true,
  deleted: true,
  rdvAccount: { select: { id: true } },
  mediateur: {
    select: {
      id: true,
      partageStatistiques: { select: { deleted: true } },
      enActivite: { select: { id: true, structureId: true } },
    },
  },
  coordinateur: {
    select: { id: true, PartageStatistiques: { select: { deleted: true } } },
  },
} satisfies Prisma.UserSelect

const personneSelect = {
  id: true,
  affectationsEmploi: {
    select: { id: true, structureAdministrativeId: true, source: true },
  },
  postes: { select: { id: true, posteConumId: true, structureId: true } },
} satisfies Prisma.PersonneMainSelect

const personneLue = (
  row: Prisma.PersonneMainGetPayload<{ select: typeof personneSelect }>,
): PersonneDeLEntrepot => ({
  id: PersonneId(row.id),
  affectations: row.affectationsEmploi.map(
    ({ id, structureAdministrativeId, source }) => ({
      id: AffectationId(id),
      employeuseId: EmployeuseId(structureAdministrativeId),
      source: SourceDAffectation(source),
    }),
  ),
  occupations: row.postes.map(({ id, posteConumId, structureId }) => ({
    id: OccupationId(id),
    posteId: PosteId(posteConumId),
    employeuseId: structureId === null ? null : EmployeuseId(structureId),
  })),
})

type Roles = {
  readonly mediateur: { readonly id: string } | null
  readonly coordinateur: { readonly id: string } | null
}

const liensDEquipe = async ({
  mediateur,
  coordinateur,
}: Roles): Promise<readonly LienDEquipe[]> =>
  (
    await prismaClient.mediateurCoordonne.findMany({
      where: {
        OR: [
          ...(mediateur === null ? [] : [{ mediateurId: mediateur.id }]),
          ...(coordinateur === null
            ? []
            : [{ coordinateurId: coordinateur.id }]),
        ],
      },
      orderBy: { creation: 'asc' },
      select: { id: true, mediateurId: true, coordinateurId: true },
    })
  ).map(({ id, mediateurId, coordinateurId }) => ({
    id: LienDEquipeId(id),
    mediateurId: MediateurId(mediateurId),
    coordinateurId: CoordinateurId(coordinateurId),
  }))

const invitations = async (
  email: string,
  { mediateur, coordinateur }: Roles,
): Promise<readonly Invitation[]> =>
  (
    await prismaClient.invitationEquipe.findMany({
      where: {
        OR: [
          { email: { equals: email, mode: 'insensitive' } },
          ...(mediateur === null ? [] : [{ mediateurId: mediateur.id }]),
          ...(coordinateur === null
            ? []
            : [{ coordinateurId: coordinateur.id }]),
        ],
      },
      orderBy: { creation: 'asc' },
      select: { email: true, coordinateurId: true, mediateurId: true },
    })
  ).map(({ email: courriel, coordinateurId, mediateurId }) => ({
    courriel: CourrielInvite(courriel),
    coordinateurId: CoordinateurId(coordinateurId),
    mediateurId: mediateurId === null ? null : MediateurId(mediateurId),
  }))

const compteAFusionner = async (
  id: UtilisateurId,
): Promise<CompteAFusionner | null> => {
  const [row, personne] = await Promise.all([
    prismaClient.user.findUnique({ where: { id }, select: compteSelect }),
    prismaClient.personneMain.findUnique({
      where: { coopId: id },
      select: personneSelect,
    }),
  ])

  if (row === null) {
    return null
  }

  const [liens, invites] = await Promise.all([
    liensDEquipe(row),
    invitations(row.email, row),
  ])

  return {
    id,
    courriel: AdresseCourriel(row.email),
    role: roleLu(row.role),
    supprime: row.deleted !== null,
    mediateur:
      row.mediateur === null
        ? null
        : {
            id: MediateurId(row.mediateur.id),
            partage: etatDuPartage(
              row.mediateur.partageStatistiques[0] ?? null,
            ),
            presences: row.mediateur.enActivite.map((presence) => ({
              id: PresenceId(presence.id),
              lieuId: LieuId(presence.structureId),
            })),
          },
    coordinateur:
      row.coordinateur === null
        ? null
        : {
            id: CoordinateurId(row.coordinateur.id),
            partage: etatDuPartage(row.coordinateur.PartageStatistiques),
          },
    liensDEquipe: liens,
    invitations: invites,
    personne: personne === null ? null : personneLue(personne),
    compteRdv: row.rdvAccount === null ? null : CompteRdvId(row.rdvAccount.id),
  }
}

export const comptesAFusionner = async ({
  sourceId,
  cibleId,
}: {
  readonly sourceId: UtilisateurId
  readonly cibleId: UtilisateurId
}): Promise<{
  readonly source: CompteAFusionner | null
  readonly cible: CompteAFusionner | null
}> => {
  const [source, cible] = await Promise.all([
    compteAFusionner(sourceId),
    compteAFusionner(cibleId),
  ])

  return { source, cible }
}
