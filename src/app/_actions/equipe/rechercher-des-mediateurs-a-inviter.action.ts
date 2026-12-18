'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { RechercherDesMediateursAInviterValidation } from '@/features/equipe/abilities/inviter-des-membres/action/rechercher-des-mediateurs-a-inviter.validation'
import { rechercherDesMediateursAInviter } from '@/features/equipe/abilities/inviter-des-membres/implementations/prisma/rechercher-des-mediateurs-a-inviter.query'
import { CoordinateurId } from '@/features/equipe/domain'
import { withInput } from '@/libraries/nextjs'

export const rechercherDesMediateursAInviterAction = actionBuilder(
  'equipe:rechercher-des-mediateurs-a-inviter',
)
  .use(withAuth())
  .use(withInput(RechercherDesMediateursAInviterValidation))
  .execute(async ({ user, input }) =>
    user.coordinateur == null
      ? { mediateurs: [], total: 0 }
      : rechercherDesMediateursAInviter({
          coordinateurId: CoordinateurId(user.coordinateur.id),
          recherche: input.recherche,
        }),
  )
