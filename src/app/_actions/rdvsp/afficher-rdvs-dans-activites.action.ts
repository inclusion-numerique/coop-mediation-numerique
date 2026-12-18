'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { AfficherRdvsDansActivitesValidation } from '@/features/rdvsp/abilities/afficher-rdvs-dans-activites/action/afficher-rdvs-dans-activites.validation'
import { afficherRdvsDansActivites } from '@/features/rdvsp/abilities/afficher-rdvs-dans-activites/domain/afficher-rdvs-dans-activites'
import { compteRdvExiste } from '@/features/rdvsp/abilities/afficher-rdvs-dans-activites/implementations/prisma/compte-rdv-existe.query'
import { enregistrerLAffichage } from '@/features/rdvsp/abilities/afficher-rdvs-dans-activites/implementations/prisma/enregistrer-l-affichage.mutation'
import { UtilisateurCoopId } from '@/features/rdvsp/domain/identifiants/utilisateur-coop-id'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

const afficher = afficherRdvsDansActivites({
  compteRdvExiste,
  enregistrerLAffichage,
})

export const afficherRdvsDansActivitesAction = actionBuilder(
  'rdvsp:afficher-rdvs-dans-activites',
)
  .use(withAuth())
  .use(withMaintenance())
  .use(withInput(AfficherRdvsDansActivitesValidation))
  .execute(
    fromResult(async ({ user, input }) => {
      const affichage = await afficher({
        utilisateurId: UtilisateurCoopId(user.id),
        afficher: input.afficher,
      })

      return affichage.success ? success(undefined) : affichage
    }),
  )
