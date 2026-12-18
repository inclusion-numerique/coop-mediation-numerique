'use server'

import { withAdmin, withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { RenouvelerLeSecretValidation } from '@/features/clients-api/abilities/renouveler-le-secret/action/renouveler-le-secret.validation'
import { renouvelerLeSecret } from '@/features/clients-api/abilities/renouveler-le-secret/domain/renouveler-le-secret'
import { enregistrerLeSecret } from '@/features/clients-api/abilities/renouveler-le-secret/implementations/prisma/enregistrer-le-secret.mutation'
import { clientApiExiste } from '@/features/clients-api/implementations/prisma/client-api-existe.query'
import { nouveauSecret } from '@/features/clients-api/implementations/secret/secret.adapter'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

export const renouvelerLeSecretAction = actionBuilder(
  'clients-api:renouveler-le-secret',
)
  .use(withAuth())
  .use(withAdmin())
  .use(withInput(RenouvelerLeSecretValidation))
  .execute(
    fromResult(async ({ input }) => {
      const resultat = await renouvelerLeSecret({
        clientApiExiste,
        genererUnSecret: nouveauSecret,
        enregistrer: enregistrerLeSecret,
      })({
        clientApiId: input.clientApiId,
        maintenant: new Date(),
      })
      return resultat.success
        ? success({ secret: resultat.data.secret })
        : resultat
    }),
  )
