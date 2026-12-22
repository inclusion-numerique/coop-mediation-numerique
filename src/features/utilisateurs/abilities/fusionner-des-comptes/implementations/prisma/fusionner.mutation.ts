import { prismaClient, type TransactionPrisma } from '@/configuration/prisma'
import type { SynchroniserLaPersonne } from '@/features/utilisateurs/implementations/prisma/registre-des-personnes.mutation'
import type {
  FusionAutorisee,
  InvitationReprise,
  RoleDeFusion,
  SortDeLaPersonne,
  SortDuCompteRdv,
} from '../../domain'

type Tx = TransactionPrisma

type ParRole = Readonly<Record<RoleDeFusion['_tag'], () => Promise<unknown>>>

const enSuite = <T>(
  elements: readonly T[],
  effectuer: (element: T) => Promise<unknown>,
): Promise<void> =>
  elements.reduce<Promise<void>>(async (precedent, element) => {
    await precedent
    await effectuer(element)
  }, Promise.resolve())

const ids = <Id>(elements: readonly { readonly id: Id }[]): Id[] =>
  elements.map(({ id }) => id)

const creerLeRole = (tx: Tx, cibleId: string): ParRole => ({
  Mediateur: () => tx.mediateur.create({ data: { userId: cibleId } }),
  Coordinateur: () => tx.coordinateur.create({ data: { userId: cibleId } }),
})

const rolesDe = async (tx: Tx, userId: string) => {
  const [mediateur, coordinateur] = await Promise.all([
    tx.mediateur.findUnique({ where: { userId }, select: { id: true } }),
    tx.coordinateur.findUnique({ where: { userId }, select: { id: true } }),
  ])
  return { mediateurId: mediateur?.id, coordinateurId: coordinateur?.id }
}

type RolesDeLaCible = Awaited<ReturnType<typeof rolesDe>>

const retirerLesDoublons = async (
  tx: Tx,
  { plan }: FusionAutorisee,
): Promise<void> => {
  await tx.mediateurCoordonne.deleteMany({
    where: { id: { in: ids(plan.liensDEquipe.enDouble) } },
  })
  await tx.mediateurEnActivite.deleteMany({
    where: { id: { in: ids(plan.presences.enDouble) } },
  })
  await enSuite(plan.invitations.enDouble, ({ courriel, coordinateurId }) =>
    tx.invitationEquipe.delete({
      where: {
        email_coordinateurId: { email: courriel, coordinateurId },
      },
    }),
  )
}

const reprendreUneInvitation =
  (tx: Tx, { cible }: FusionAutorisee, roles: RolesDeLaCible) =>
  ({ courriel, coordinateurId, recue, envoyee }: InvitationReprise) =>
    tx.invitationEquipe.update({
      where: { email_coordinateurId: { email: courriel, coordinateurId } },
      data: {
        ...(recue && roles.mediateurId !== undefined
          ? { email: cible.courriel, mediateurId: roles.mediateurId }
          : {}),
        ...(envoyee && roles.coordinateurId !== undefined
          ? { coordinateurId: roles.coordinateurId }
          : {}),
      },
    })

const reprendreLesInvitations = async (
  tx: Tx,
  fusion: FusionAutorisee,
  roles: RolesDeLaCible,
): Promise<void> =>
  enSuite(
    fusion.plan.invitations.aReprendre,
    reprendreUneInvitation(tx, fusion, roles),
  )

const fusionnerLesMediateurs = async (
  tx: Tx,
  { source, cible, plan }: FusionAutorisee,
  cibleId: string | undefined,
): Promise<void> => {
  const sourceId = source.mediateur?.id
  if (sourceId === undefined || cibleId === undefined) {
    return
  }

  const deLaSource = { where: { mediateurId: sourceId } }
  const versLaCible = { data: { mediateurId: cibleId } }

  await tx.activite.updateMany({ ...deLaSource, ...versLaCible })
  await tx.tag.updateMany({ ...deLaSource, ...versLaCible })
  await tx.beneficiaire.updateMany({ ...deLaSource, ...versLaCible })
  await tx.partageStatistiques.deleteMany(deLaSource)
  await tx.invitationEquipe.updateMany({
    where: {
      email: { equals: cible.courriel, mode: 'insensitive' },
      mediateurId: null,
    },
    ...versLaCible,
  })
  await tx.mediateurEnActivite.updateMany({
    where: { id: { in: ids(plan.presences.aReprendre) } },
    ...versLaCible,
  })
  await tx.mediateurCoordonne.updateMany({
    where: {
      id: { in: ids(plan.liensDEquipe.aReprendre) },
      mediateurId: sourceId,
    },
    ...versLaCible,
  })
}

const fusionnerLesCoordinateurs = async (
  tx: Tx,
  { source, plan }: FusionAutorisee,
  cibleId: string | undefined,
): Promise<void> => {
  const sourceId = source.coordinateur?.id
  if (sourceId === undefined || cibleId === undefined) {
    return
  }

  const deLaSource = { where: { coordinateurId: sourceId } }
  const versLaCible = { data: { coordinateurId: cibleId } }

  await tx.mediateurCoordonne.updateMany({
    where: {
      id: { in: ids(plan.liensDEquipe.aReprendre) },
      coordinateurId: sourceId,
    },
    ...versLaCible,
  })
  await tx.partageStatistiques.deleteMany(deLaSource)
  await tx.activiteCoordination.updateMany({ ...deLaSource, ...versLaCible })
  await tx.tag.updateMany({ ...deLaSource, ...versLaCible })
}

const fusionnerLeRole = (
  tx: Tx,
  fusion: FusionAutorisee,
  roles: RolesDeLaCible,
): ParRole => ({
  Mediateur: () => fusionnerLesMediateurs(tx, fusion, roles.mediateurId),
  Coordinateur: () =>
    fusionnerLesCoordinateurs(tx, fusion, roles.coordinateurId),
})

const fusionnerLesPersonnes = async (
  tx: Tx,
  personne: SortDeLaPersonne,
  compteCibleId: string,
): Promise<void> => {
  if (personne._tag === 'SansPersonne') {
    return
  }

  if (personne._tag === 'Rattacher') {
    await tx.personneMain.update({
      where: { id: personne.personneId },
      data: { coopId: compteCibleId },
    })
    return
  }

  const { sourceId, cibleId, affectations, occupations } = personne
  const deLaSource = { where: { personneId: sourceId } }
  const versLaCible = { data: { personneId: cibleId } }

  await tx.personneAffectationEmploiMain.deleteMany({
    where: { id: { in: ids(affectations.enDouble) } },
  })
  await tx.personneAffectationEmploiMain.updateMany({
    where: { id: { in: ids(affectations.aReprendre) } },
    ...versLaCible,
  })
  await tx.contratMain.updateMany({ ...deLaSource, ...versLaCible })
  await tx.formationMain.updateMany({ ...deLaSource, ...versLaCible })
  await tx.posteMain.updateMany({
    where: { id: { in: ids(occupations.enDouble) } },
    data: { personneId: null },
  })
  await tx.posteMain.updateMany({
    where: { id: { in: ids(occupations.aReprendre) } },
    ...versLaCible,
  })
  await tx.personneMain.delete({ where: { id: sourceId } })
}

const transfererLeCompteRdv = async (
  tx: Tx,
  compteRdv: SortDuCompteRdv,
  cibleId: string,
): Promise<void> => {
  if (compteRdv._tag === 'SansCompteRdv') {
    return
  }

  const { compteRdvId } = compteRdv

  if (compteRdv._tag === 'Transferer') {
    await tx.rdvAccount.update({
      where: { id: compteRdvId },
      data: { userId: cibleId },
    })
    return
  }

  await tx.rdv.deleteMany({ where: { rdvAccountId: compteRdvId } })
  await tx.rdvSyncLog.deleteMany({ where: { rdvAccountId: compteRdvId } })
  await tx.rdvAccountOrganisation.deleteMany({
    where: { accountId: compteRdvId },
  })
  await tx.rdvAccount.delete({ where: { id: compteRdvId } })
}

const transfererLaConnexion = (tx: Tx, sourceId: string, cibleId: string) =>
  tx.account.updateMany({
    where: { userId: sourceId },
    data: { userId: cibleId },
  })

const reattribuerLesTraces = async (
  tx: Tx,
  sourceId: string,
  cibleId: string,
) => {
  await tx.mutation.updateMany({
    where: { userId: sourceId },
    data: { userId: cibleId },
  })
  await tx.lieuInclusion.updateMany({
    where: { creationParId: sourceId },
    data: { creationParId: cibleId },
  })
  await tx.lieuInclusion.updateMany({
    where: { derniereModificationParId: sourceId },
    data: { derniereModificationParId: cibleId },
  })
  await tx.lieuInclusion.updateMany({
    where: { suppressionParId: sourceId },
    data: { suppressionParId: cibleId },
  })
  await tx.mediateurEnActivite.updateMany({
    where: { creationParId: sourceId },
    data: { creationParId: cibleId },
  })
  await tx.mediateurEnActivite.updateMany({
    where: { derniereModificationParId: sourceId },
    data: { derniereModificationParId: cibleId },
  })
  await tx.mediateurEnActivite.updateMany({
    where: { suppressionParId: sourceId },
    data: { suppressionParId: cibleId },
  })
  await tx.session.updateMany({
    where: { usurperId: sourceId },
    data: { usurperId: null },
  })
}

const retirerLaSource = async (tx: Tx, sourceId: string) => {
  await tx.session.deleteMany({ where: { userId: sourceId } })
  await tx.coordinateur.deleteMany({ where: { userId: sourceId } })
  await tx.mediateur.deleteMany({ where: { userId: sourceId } })
  await tx.user.delete({ where: { id: sourceId } })
}

const revoquerLePartage = (
  tx: Tx,
  cibleId: string,
  revoqueLe: Date,
): ParRole => ({
  Mediateur: () =>
    tx.partageStatistiques.updateMany({
      where: { mediateur: { userId: cibleId } },
      data: { deleted: revoqueLe },
    }),
  Coordinateur: () =>
    tx.partageStatistiques.updateMany({
      where: { coordinateur: { userId: cibleId } },
      data: { deleted: revoqueLe },
    }),
})

export const fusionner =
  (synchroniserLaPersonne: SynchroniserLaPersonne) =>
  async (fusion: FusionAutorisee): Promise<void> => {
    const { source, cible, plan } = fusion

    await prismaClient.$transaction(
      async (tx) => {
        await enSuite(plan.rolesACreer, (role) =>
          creerLeRole(tx, cible.id)[role._tag](),
        )
        await enSuite(plan.partagesARevoquer, (role) =>
          revoquerLePartage(tx, cible.id, plan.revoqueLe)[role._tag](),
        )
        const roles = await rolesDe(tx, cible.id)
        await retirerLesDoublons(tx, fusion)
        await reprendreLesInvitations(tx, fusion, roles)
        await enSuite(plan.rolesAFusionner, (role) =>
          fusionnerLeRole(tx, fusion, roles)[role._tag](),
        )
        await fusionnerLesPersonnes(tx, plan.personne, cible.id)
        await reattribuerLesTraces(tx, source.id, cible.id)
        await transfererLaConnexion(tx, source.id, cible.id)
        await transfererLeCompteRdv(tx, plan.compteRdv, cible.id)
        await retirerLaSource(tx, source.id)
        await synchroniserLaPersonne(tx, cible.id)
      },
      { timeout: 60_000 },
    )
  }
