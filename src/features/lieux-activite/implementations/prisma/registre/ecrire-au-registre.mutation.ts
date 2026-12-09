import type { Prisma } from '@/generated/prisma/client'
import type { Lieu } from '../../../domain/lieu'
import { signatureCoop } from '../../../domain/registre/signature-coop'
import { lieuCoopToDomain } from '../lieu.transfer'
import type { LigneDuLieuCoop } from '../ligne-du-lieu.select'
import { adresseDuRegistre } from './adresse-du-registre.query'
import type { ColonnesAEcrire } from './colonnes-a-ecrire.select'
import { identifiantCartoRevendique } from './identifiant-carto-revendique.query'
import { inscriptionVisee } from './inscription-visee.query'
import { type ColonnesDuRegistre, lieuVersRegistre } from './lieu.transfer'

type SignatureCoop = ReturnType<typeof signatureCoop>

type AdresseDuLieu = { readonly adresseId: number | null }

const adresseDuLieu = async (
  transaction: Prisma.TransactionClient,
  lieu: Lieu,
): Promise<AdresseDuLieu> => ({
  adresseId: await adresseDuRegistre(transaction, lieu),
})

type ColonnesSignees = Partial<ColonnesDuRegistre> &
  SignatureCoop &
  Partial<AdresseDuLieu>

type LigneSignee = ColonnesDuRegistre & SignatureCoop & AdresseDuLieu

const mettreAJour = async (
  transaction: Prisma.TransactionClient,
  id: number,
  colonnes: ColonnesSignees,
): Promise<void> => {
  await transaction.lieuInclusionRegistreMain.update({
    where: { id },
    data: colonnes,
  })
}

const adopter = async (
  transaction: Prisma.TransactionClient,
  id: number,
  lieu: Lieu,
  colonnes: ColonnesSignees,
): Promise<void> => {
  await transaction.lieuInclusionRegistreMain.update({
    where: { id },
    data: {
      ...colonnes,
      structureCartographieNationaleId: await identifiantCartoRevendique(
        transaction,
        lieu,
        id,
      ),
      structureCoopId: lieu.id,
    },
  })
}

const inscrire = async (
  transaction: Prisma.TransactionClient,
  lieu: Lieu,
  ligne: LigneSignee,
  maintenant: Date,
): Promise<void> => {
  await transaction.lieuInclusionRegistreMain.create({
    data: {
      ...ligne,
      structureCartographieNationaleId: await identifiantCartoRevendique(
        transaction,
        lieu,
        null,
      ),
      structureCoopId: lieu.id,
      createdAt: maintenant,
    },
  })
}

export const ecrireAuRegistre = async (
  transaction: Prisma.TransactionClient,
  {
    lieu,
    colonnes,
    reecrireLAdresse,
    maintenant,
  }: {
    readonly lieu: Lieu
    readonly colonnes: ColonnesAEcrire
    readonly reecrireLAdresse: boolean
    readonly maintenant: Date
  },
): Promise<void> => {
  const toutes = lieuVersRegistre(lieu)
  const signature = signatureCoop(maintenant)
  const choisies = { ...colonnes(toutes), ...signature }
  const visee = await inscriptionVisee(transaction, lieu)

  if (visee._tag === 'DejaInscrite')
    return mettreAJour(transaction, visee.id, {
      ...choisies,
      ...(reecrireLAdresse ? await adresseDuLieu(transaction, lieu) : {}),
    })

  const adresse = await adresseDuLieu(transaction, lieu)

  if (visee._tag === 'AAdopter')
    return adopter(transaction, visee.id, lieu, { ...choisies, ...adresse })

  return inscrire(
    transaction,
    lieu,
    { ...toutes, ...signature, ...adresse },
    maintenant,
  )
}

export const ecrireLeLieuAuRegistre = async (
  transaction: Prisma.TransactionClient,
  {
    ligne,
    colonnes,
    maintenant,
  }: {
    readonly ligne: LigneDuLieuCoop
    readonly colonnes: ColonnesAEcrire
    readonly maintenant: Date
  },
): Promise<void> =>
  ecrireAuRegistre(transaction, {
    lieu: lieuCoopToDomain(ligne),
    colonnes,
    reecrireLAdresse: true,
    maintenant,
  })
