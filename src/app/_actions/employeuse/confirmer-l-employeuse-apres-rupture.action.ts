'use server'

import { actionBuilder } from '@/configuration/nextjs'
import { reattribuerLesActivitesALEmployeuse } from '@/features/activites/abilities/reattribuer-les-activites-a-l-employeuse/domain/reattribuer-les-activites-a-l-employeuse'
import { activitesDeLaPeriode } from '@/features/activites/abilities/reattribuer-les-activites-a-l-employeuse/implementations/prisma/activites-de-la-periode.query'
import {
  DateDActivite,
  EmployeuseId as EmployeuseIdDesActivites,
  UtilisateurId as UtilisateurIdDesActivites,
} from '@/features/activites/domain'
import { adresseDeLEmployeuse } from '@/features/activites/implementations/prisma/adresse-de-l-employeuse.query'
import { communeDeLEmployeuseDepuis } from '@/features/activites/implementations/prisma/fournisseurs-de-la-saisie.transfer'
import { recalerLesActivites } from '@/features/activites/implementations/prisma/recaler-les-activites.mutation'
import { withAuth } from '@/features/authentification/middlewares/with-auth'
import { withMediateur } from '@/features/authentification/middlewares/with-mediateur'
import { CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ERRORS } from '@/features/employeuse/abilities/confirmer-l-employeuse-apres-rupture/action/confirmer-l-employeuse-apres-rupture.errors'
import { ConfirmerLEmployeuseApresRuptureValidation } from '@/features/employeuse/abilities/confirmer-l-employeuse-apres-rupture/action/confirmer-l-employeuse-apres-rupture.validation'
import { confirmerLEmployeuseApresRupture } from '@/features/employeuse/abilities/confirmer-l-employeuse-apres-rupture/domain/confirmer-l-employeuse-apres-rupture'
import { enregistrerLaConfirmation } from '@/features/employeuse/abilities/confirmer-l-employeuse-apres-rupture/implementations/prisma/enregistrer-la-confirmation.mutation'
import { EmployeuseId, UtilisateurId } from '@/features/employeuse/domain'
import { lireLaSituationApresRupture } from '@/features/employeuse/implementations/prisma/situation-apres-rupture.query'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

const reattribuer = reattribuerLesActivitesALEmployeuse({
  activitesDeLaPeriode,
  communeDeLEmployeuse: communeDeLEmployeuseDepuis(adresseDeLEmployeuse),
  recalerLesActivites,
})

export const confirmerLEmployeuseApresRuptureAction = actionBuilder()
  .use(withAuth())
  .use(withMaintenance())
  .use(withMediateur())
  .use(withInput(ConfirmerLEmployeuseApresRuptureValidation))
  .execute(
    fromResult(
      async ({ input, user }) => {
        const confirmation = await confirmerLEmployeuseApresRupture({
          lireLaSituationApresRupture,
          enregistrer: enregistrerLaConfirmation,
          reattribuerLesActivites: async ({
            utilisateurId,
            employeuseId,
            du,
            au,
          }) => ({
            reattribuees: (
              await reattribuer({
                utilisateurId: UtilisateurIdDesActivites(utilisateurId),
                employeuseId: EmployeuseIdDesActivites(employeuseId),
                du: DateDActivite(du),
                au: DateDActivite(au),
              })
            ).data.reattribuees.length,
          }),
        })({
          utilisateurId: UtilisateurId(user.id),
          employeuseId: EmployeuseId(input.employeuseId),
          maintenant: new Date(),
        })

        return confirmation.success ? success(undefined) : confirmation
      },
      { onError: CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ERRORS },
    ),
  )
