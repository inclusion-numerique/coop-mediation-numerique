import { prismaClient } from '@/configuration/prisma'
import { attraperEnEchecTechnique } from '@/libraries/result'
import type { Rdv } from '../../../../domain/rdv/rdv'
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
  AppliquerPlanLot,
  SupprimerMotifsOrphelins,
  SupprimerRdvs,
} from '../../domain/ports'

const traceJson = (brut: unknown) => JSON.parse(JSON.stringify(brut ?? {}))

const ecrireRdv = async (rdv: Rdv, brut: unknown, etatDu: Date) =>
  prismaClient.$transaction(async (transaction) => {
    const colonnes = {
      ...rdvFromDomain(rdv),
      rawData: traceJson(brut),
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

    await transaction.rdvParticipation.deleteMany({ where: { rdvId: rdv.id } })

    await transaction.rdvParticipation.createMany({
      data: rdv.participations.map((participation) => ({
        ...participationFromDomain(participation),
        rdvId: rdv.id,
      })),
    })
  })

export const appliquerPlanLot: AppliquerPlanLot = attraperEnEchecTechnique(
  async ({ plan, bruts, etatDu }) => {
    await prismaClient.rdvUser.createMany({
      data: plan.usagers.aCreer.map((usager) => ({
        ...usagerFromDomain(usager),
        etatLuLe: etatDu,
      })),
      skipDuplicates: true,
    })

    await Promise.all(
      plan.usagers.aMettreAJour.map((usager) =>
        prismaClient.rdvUser.updateMany({
          where: { id: usager.id, ...etatPlusAncienQue(etatDu) },
          data: { ...usagerFromDomain(usager), etatLuLe: etatDu },
        }),
      ),
    )

    await prismaClient.rdvLieu.createMany({
      data: plan.lieux.aCreer.map((lieu) => ({
        ...lieuFromDomain(lieu),
        etatLuLe: etatDu,
      })),
      skipDuplicates: true,
    })

    await Promise.all(
      plan.lieux.aMettreAJour.map((lieu) =>
        prismaClient.rdvLieu.updateMany({
          where: { id: lieu.id, ...etatPlusAncienQue(etatDu) },
          data: { ...lieuFromDomain(lieu), etatLuLe: etatDu },
        }),
      ),
    )

    await prismaClient.rdvMotif.createMany({
      data: plan.motifs.aCreer.map((motif) => ({
        ...motifFromDomain(motif),
        etatLuLe: etatDu,
      })),
      skipDuplicates: true,
    })

    await Promise.all(
      plan.motifs.aMettreAJour.map((motif) =>
        prismaClient.rdvMotif.updateMany({
          where: { id: motif.id, ...etatPlusAncienQue(etatDu) },
          data: { ...motifFromDomain(motif), etatLuLe: etatDu },
        }),
      ),
    )

    await [...plan.rdvs.aCreer, ...plan.rdvs.aMettreAJour].reduce(
      async (precedent, rdv) => {
        await precedent
        await ecrireRdv(rdv, bruts.get(rdv.id) ?? {}, etatDu)
      },
      Promise.resolve(),
    )
  },
)

export const supprimerRdvs: SupprimerRdvs = attraperEnEchecTechnique(
  async ({ rdvIds, ecritsAvant }) => {
    await prismaClient.rdv.deleteMany({
      where: { id: { in: [...rdvIds] }, ...etatPlusAncienQue(ecritsAvant) },
    })
  },
)

export const supprimerMotifsOrphelins: SupprimerMotifsOrphelins =
  attraperEnEchecTechnique(async (organisationIds) => {
    const { count } = await prismaClient.rdvMotif.deleteMany({
      where: {
        rdvs: { none: {} },
        organisationId: { in: [...organisationIds] },
      },
    })

    return count
  })
