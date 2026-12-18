'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { exigerLEmpreinteDeSession } from '@/features/authentification/implementations/session/empreinte-de-session.query'
import { terminerLUsurpation as terminer } from '@/features/utilisateurs/abilities/terminer-l-usurpation/domain/terminer-l-usurpation'
import { rendreLaSession } from '@/features/utilisateurs/abilities/terminer-l-usurpation/implementations/prisma/rendre-la-session.mutation'
import { sessionCourante } from '@/features/utilisateurs/abilities/terminer-l-usurpation/implementations/prisma/session-courante.query'
import { fromResult } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

const terminerLUsurpation = terminer({
  lireLaSession: sessionCourante,
  rendreLaSession,
})

export const terminerLUsurpationAction = actionBuilder(
  'utilisateurs:terminer-l-usurpation',
)
  .use(withAuth())
  .execute(
    fromResult(async () => {
      const resultat = await terminerLUsurpation({
        empreinte: await exigerLEmpreinteDeSession(),
      })
      return resultat.success ? success({ nom: resultat.data.nom }) : resultat
    }),
  )
