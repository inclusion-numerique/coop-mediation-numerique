import { prismaClient, type TransactionPrisma } from '@/configuration/prisma'
import {
  lieuFromDomain,
  motifFromDomain,
  usagerFromDomain,
} from '../../../../implementations/prisma/entourage.transfer'
import { etatPlusAncienQue } from '../../../../implementations/prisma/etat-plus-ancien.where'
import {
  participationFromDomain,
  rdvFromDomain,
} from '../../../../implementations/prisma/rdv.transfer'
import type {
  EnregistrerRdvDeLaNotification,
  SupprimerRdvDeLaNotification,
} from '../../domain/ports'

const enregistrerLEntourage = async (
  transaction: TransactionPrisma,
  rdv: Parameters<EnregistrerRdvDeLaNotification>[0]['rdv'],
  etatDu: Date,
) => {
  await transaction.rdvUser.createMany({
    data: rdv.participations.map((participation) => ({
      ...usagerFromDomain(participation.usager),
      etatLuLe: etatDu,
    })),
    skipDuplicates: true,
  })

  if (rdv.lieu !== null) {
    const lieu = { ...lieuFromDomain(rdv.lieu), etatLuLe: etatDu }
    await transaction.rdvLieu.createMany({
      data: [lieu],
      skipDuplicates: true,
    })
    await transaction.rdvLieu.updateMany({
      where: { id: rdv.lieu.id, ...etatPlusAncienQue(etatDu) },
      data: lieu,
    })
  }

  if (rdv.motif !== null) {
    const motif = { ...motifFromDomain(rdv.motif), etatLuLe: etatDu }
    await transaction.rdvMotif.createMany({
      data: [motif],
      skipDuplicates: true,
    })
    await transaction.rdvMotif.updateMany({
      where: { id: rdv.motif.id, ...etatPlusAncienQue(etatDu) },
      data: motif,
    })
  }
}

export const enregistrerRdvDeLaNotification: EnregistrerRdvDeLaNotification =
  async ({ rdv, etatDu }) => {
    await prismaClient.$transaction(async (transaction) => {
      await enregistrerLEntourage(transaction, rdv, etatDu)

      const colonnes = {
        ...rdvFromDomain(rdv),
        etatLuLe: etatDu,
      }

      const { count: cree } = await transaction.rdv.createMany({
        data: [colonnes],
        skipDuplicates: true,
      })

      const remplace =
        cree === 1 ||
        (
          await transaction.rdv.updateMany({
            where: { id: rdv.id, ...etatPlusAncienQue(etatDu) },
            data: colonnes,
          })
        ).count === 1

      if (!remplace) {
        return
      }

      await transaction.rdvParticipation.deleteMany({
        where: { rdvId: rdv.id },
      })

      await transaction.rdvParticipation.createMany({
        data: rdv.participations.map((participation) => ({
          ...participationFromDomain(participation),
          rdvId: rdv.id,
        })),
      })
    })
  }

export const supprimerRdvDeLaNotification: SupprimerRdvDeLaNotification =
  async (rdvId) => {
    await prismaClient.rdv.deleteMany({ where: { id: rdvId } })
  }
