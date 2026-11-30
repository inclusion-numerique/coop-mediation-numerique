import { prismaClient } from '@/configuration/prisma'
import { attraperEnEchecTechnique } from '@/libraries/result'
import { champsPartagesDeLUsager } from '../../domain/champs-partages'
import type { UsagerId } from '../../domain/identifiants/usager-id'
import { usagerToDomain } from './rdv.transfer'

export const lireLesUsagers = attraperEnEchecTechnique(
  async (usagerIds: readonly UsagerId[]) =>
    (
      await prismaClient.rdvUser.findMany({
        where: { id: { in: [...usagerIds] } },
      })
    ).map((ligne) => {
      const usager = usagerToDomain(ligne)
      return {
        rdvUserId: usager.id,
        champs: champsPartagesDeLUsager(usager),
        estUnProche: usager.responsableId !== null,
        luLe: ligne.etatLuLe ?? ligne.syncedAt,
      }
    }),
)
