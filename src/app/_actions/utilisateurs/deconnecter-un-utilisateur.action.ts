'use server'

import { withAdmin, withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { DeconnecterUnUtilisateurValidation } from '@/features/utilisateurs/abilities/deconnecter-un-utilisateur/action/deconnecter-un-utilisateur.validation'
import { deconnecterUnUtilisateur } from '@/features/utilisateurs/abilities/deconnecter-un-utilisateur/domain/deconnecter-un-utilisateur'
import { compteExiste } from '@/features/utilisateurs/abilities/deconnecter-un-utilisateur/implementations/prisma/compte-existe.query'
import { fermerLesSessions } from '@/features/utilisateurs/abilities/deconnecter-un-utilisateur/implementations/prisma/fermer-les-sessions.mutation'
import { UtilisateurId } from '@/features/utilisateurs/domain'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

export const deconnecterUnUtilisateurAction = actionBuilder(
  'utilisateurs:deconnecter-un-utilisateur',
)
  .use(withAuth())
  .use(withAdmin())
  .use(withInput(DeconnecterUnUtilisateurValidation))
  .execute(
    fromResult(async ({ input }) => {
      const resultat = await deconnecterUnUtilisateur({
        compteExiste,
        fermerLesSessions,
      })({ utilisateurId: UtilisateurId.safe(input.utilisateurId) })
      return resultat.success
        ? success({ sessionsFermees: resultat.data.sessionsFermees })
        : resultat
    }),
  )
