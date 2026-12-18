import type { TransactionPrisma } from '@/configuration/prisma'
import {
  type CopieDeTag,
  type Essaimage,
  type RepriseDeTag,
  TagId,
} from '../../domain'

type Transaction = TransactionPrisma

const deplacerLesLiens = async (
  transaction: Transaction,
  { depuis, mediateurId, vers }: RepriseDeTag,
): Promise<void> => {
  const liens = await transaction.activitesTags.findMany({
    where: { tagId: depuis, activite: { mediateurId } },
    select: { activiteId: true },
  })

  await transaction.activitesTags.createMany({
    data: liens.map(({ activiteId }) => ({ activiteId, tagId: vers })),
    skipDuplicates: true,
  })

  await transaction.activitesTags.deleteMany({
    where: {
      tagId: depuis,
      activiteId: { in: liens.map(({ activiteId }) => activiteId) },
    },
  })
}

const deplacer = (
  transaction: Transaction,
  reprises: readonly RepriseDeTag[],
): Promise<void> =>
  reprises.reduce<Promise<void>>(async (precedentes, reprise) => {
    await precedentes
    await deplacerLesLiens(transaction, reprise)
  }, Promise.resolve())

const creerLaCopie = async (
  transaction: Transaction,
  { mediateurId, nom, description, departement, depuis }: CopieDeTag,
): Promise<void> => {
  const { id } = await transaction.tag.create({
    data: { nom, description, departement, mediateurId },
    select: { id: true },
  })

  await deplacer(
    transaction,
    depuis.map((tagId) => ({ depuis: tagId, mediateurId, vers: TagId(id) })),
  )
}

export const essaimer = async (
  transaction: Transaction,
  { copies, reprises }: Essaimage,
): Promise<void> => {
  await copies.reduce<Promise<void>>(async (precedentes, copie) => {
    await precedentes
    await creerLaCopie(transaction, copie)
  }, Promise.resolve())

  await deplacer(transaction, reprises)
}
