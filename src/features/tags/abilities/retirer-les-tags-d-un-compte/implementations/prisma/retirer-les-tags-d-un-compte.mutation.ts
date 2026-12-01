import { prismaClient } from '@/configuration/prisma'
import type { Prisma } from '@/generated/prisma/client'
import type { CopieDeTag, RepriseDeTag } from '../../../../domain'
import { essaimer } from '../../../../implementations/prisma/essaimage.mutation'
import type { AppliquerLeRetraitDesTags } from '../../domain/ports'
import type { RetraitDesTags } from '../../domain/retrait-des-tags'

type Transaction = Prisma.TransactionClient

const supprimerLesTagsActifs = async (
  transaction: Transaction,
  { supprimeLe, supprimes }: RetraitDesTags,
): Promise<ReadonlySet<string>> =>
  new Set(
    (
      await transaction.tag.updateManyAndReturn({
        where: { id: { in: [...supprimes] }, suppression: null },
        data: { suppression: supprimeLe, modification: supprimeLe },
        select: { id: true },
      })
    ).map(({ id }) => id),
  )

const ciblesActives = async (
  transaction: Transaction,
  reprises: readonly RepriseDeTag[],
): Promise<ReadonlySet<string>> =>
  new Set(
    (
      await transaction.tag.findMany({
        where: {
          id: { in: reprises.map(({ vers }) => vers) },
          suppression: null,
        },
        select: { id: true },
      })
    ).map(({ id }) => id),
  )

const copiesDesTagsSupprimes = (
  copies: readonly CopieDeTag[],
  supprimes: ReadonlySet<string>,
): readonly CopieDeTag[] =>
  copies
    .map((copie) => ({
      ...copie,
      depuis: copie.depuis.filter((tagId) => supprimes.has(tagId)),
    }))
    .filter(({ depuis }) => depuis.length > 0)

export const appliquerLeRetraitDesTags: AppliquerLeRetraitDesTags = async (
  retrait,
) =>
  prismaClient.$transaction(async (transaction) => {
    const supprimes = await supprimerLesTagsActifs(transaction, retrait)
    const cibles = await ciblesActives(transaction, retrait.reprises)

    const copies = copiesDesTagsSupprimes(retrait.copies, supprimes)
    const reprises = retrait.reprises.filter(
      ({ depuis, vers }) => supprimes.has(depuis) && cibles.has(vers),
    )

    await essaimer(transaction, { copies, reprises })

    return {
      supprimes: retrait.supprimes.filter((tagId) => supprimes.has(tagId)),
      copies,
      reprises,
    }
  })
