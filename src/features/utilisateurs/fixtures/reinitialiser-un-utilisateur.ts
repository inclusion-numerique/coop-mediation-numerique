import { prismaClient } from '@/configuration/prisma'
import { sansDrapeauDispositif } from '@/features/utilisateurs/fixtures/enregistrer-les-utilisateurs'
import {
  coordinations,
  personas,
} from '@/features/utilisateurs/fixtures/personas'
import {
  type EmployeuseDeDemonstration,
  garantirAffectationEmployeuse,
  garantirAffectationIdposte,
  garantirContratRompu,
  refleterCoordinateurDansMain,
} from '@/features/utilisateurs/fixtures/personnes-main-conseiller-numerique'
import type { Prisma, Session } from '@/generated/prisma/client'

type Coordination = {
  coordinateurId: string
  mediateurIds: string[]
}

export type DonneesDeDemonstration = {
  readonly employeuse: EmployeuseDeDemonstration
  readonly semerLesActivitesDansLesLieux: (
    mediateurId: string,
  ) => Promise<unknown>
  readonly semerLesBeneficiaires: (mediateurId: string) => Promise<unknown>
  readonly semerLesCras: (mediateurId: string) => Promise<unknown>
  readonly semerLesCoordinations: (
    coordinations: Coordination[],
  ) => Promise<unknown>
  readonly reinitialiserLeCompteRdv: (utilisateurId: string) => Promise<unknown>
}

const compteSelect = {
  id: true,
  isFixture: true,
  firstName: true,
  lastName: true,
  name: true,
  email: true,
  mediateur: { select: { id: true } },
  coordinateur: { select: { id: true } },
} as const

const isCoordinateur = (resetedUser: {
  coordinateur: { id: string } | null
}): resetedUser is { coordinateur: { id: string } } =>
  resetedUser.coordinateur?.id != null

const isMediateur = (user: {
  mediateur: { id: string } | null
}): user is { mediateur: { id: string } } => user.mediateur?.id != null

const onlyForCoordinateur =
  ({ coordinateur }: { coordinateur: { id: string } }) =>
  ({ coordinateurId }: Coordination) =>
    coordinateurId === coordinateur.id

const onlyForMediateur =
  ({ mediateur }: { mediateur: { id: string } }) =>
  ({ mediateurIds }: Coordination) =>
    mediateurIds.includes(mediateur.id)

const toCoordinationFor =
  ({ mediateur }: { mediateur: { id: string } }) =>
  ({ coordinateurId }: Coordination) => ({
    coordinateurId,
    mediateurIds: [mediateur.id],
  })

const supprimerLeCompte = async (
  user: Prisma.UserGetPayload<{ select: typeof compteSelect }>,
  demonstration: DonneesDeDemonstration,
) => {
  const { id } = user
  await demonstration.reinitialiserLeCompteRdv(user.id)

  const mediateurId = user.mediateur?.id

  if (mediateurId) {
    await prismaClient.accompagnement.deleteMany({
      where: {
        activite: {
          mediateurId,
        },
      },
    })

    await prismaClient.activite.deleteMany({
      where: {
        mediateurId,
      },
    })

    await prismaClient.mediateurEnActivite.deleteMany({
      where: {
        mediateurId,
      },
    })

    await prismaClient.mediateurCoordonne.deleteMany({
      where: {
        mediateurId,
      },
    })

    await prismaClient.beneficiaire.deleteMany({
      where: {
        mediateurId,
      },
    })

    await prismaClient.beneficiaire.deleteMany({
      where: {
        mediateurId,
      },
    })

    await prismaClient.invitationEquipe.deleteMany({
      where: {
        mediateurId,
      },
    })

    await prismaClient.mediateur.delete({
      where: {
        id: mediateurId,
      },
    })
  }

  if (user.coordinateur) {
    const coordinateurId = user.coordinateur.id
    await prismaClient.mediateurCoordonne.deleteMany({
      where: {
        coordinateurId,
      },
    })

    await prismaClient.invitationEquipe.deleteMany({
      where: {
        coordinateurId,
      },
    })

    await prismaClient.coordinateur.delete({
      where: {
        id: coordinateurId,
      },
    })
  }

  await prismaClient.user.delete({
    where: {
      id,
    },
  })
}

const semerLesDonnees = async (
  resetedUser: Prisma.UserGetPayload<{ select: typeof compteSelect }>,
  demonstration: DonneesDeDemonstration,
  processCoordinations: boolean,
) => {
  if (isMediateur(resetedUser)) {
    const mediateurId = resetedUser.mediateur.id
    await demonstration.semerLesActivitesDansLesLieux(mediateurId)
    await demonstration.semerLesBeneficiaires(mediateurId)
    await demonstration.semerLesCras(mediateurId)

    if (processCoordinations) {
      await demonstration.semerLesCoordinations(
        coordinations
          .filter(onlyForMediateur(resetedUser))
          .map(toCoordinationFor(resetedUser)),
      )
    }
  }

  if (isCoordinateur(resetedUser) && processCoordinations) {
    await demonstration.semerLesCoordinations(
      coordinations.filter(onlyForCoordinateur(resetedUser)),
    )
  }
}

export const reinitialiserUnUtilisateur = async (
  { id }: { id: string },
  demonstration: DonneesDeDemonstration,
  processCoordinations = true,
) => {
  const userId = id

  const user = await prismaClient.user.findUnique({
    where: {
      id,
    },
    select: compteSelect,
  })

  const userFixture = personas.find((u) => u.id === userId)
  if (!userFixture || (user !== null && !user.isFixture)) {
    throw new Error(`User with id ${id} is not a fixture user`)
  }

  const sessions: Session[] = user
    ? await prismaClient.session.findMany({ where: { userId: user.id } })
    : []

  if (user) {
    await supprimerLeCompte(user, demonstration)
  }

  const resetedUser = await prismaClient.user.create({
    data: sansDrapeauDispositif(userFixture),
    select: compteSelect,
  })

  if (userFixture.isConseillerNumerique) {
    await garantirAffectationIdposte(
      prismaClient,
      demonstration.employeuse,
      userFixture.id,
    )
  }

  if (userFixture.employeDeLaStructureEmployeuse) {
    await garantirAffectationEmployeuse(
      prismaClient,
      demonstration.employeuse,
      userFixture.id,
    )
  }

  await refleterCoordinateurDansMain(prismaClient)

  await garantirContratRompu(
    prismaClient,
    demonstration.employeuse,
    userFixture.id,
  )

  await prismaClient.session.createMany({
    data: sessions,
  })

  await semerLesDonnees(resetedUser, demonstration, processCoordinations)

  return resetedUser
}
