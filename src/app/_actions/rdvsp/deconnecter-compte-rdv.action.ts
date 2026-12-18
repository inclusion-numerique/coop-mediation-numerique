'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { deconnecterCompteRdv } from '@/features/rdvsp/abilities/deconnecter-compte-rdv/domain/deconnecter-compte-rdv'
import { compteRdvDeLUtilisateur } from '@/features/rdvsp/abilities/deconnecter-compte-rdv/implementations/prisma/compte-rdv-de-l-utilisateur.query'
import { enregistrerLeCompteDeconnecte } from '@/features/rdvsp/abilities/deconnecter-compte-rdv/implementations/prisma/enregistrer-le-compte-deconnecte.mutation'
import { UtilisateurCoopId } from '@/features/rdvsp/domain/identifiants/utilisateur-coop-id'
import { fromResult } from '@/libraries/nextjs'

const deconnecter = deconnecterCompteRdv({
  compteDeLUtilisateur: compteRdvDeLUtilisateur,
  enregistrer: enregistrerLeCompteDeconnecte,
})

export const deconnecterCompteRdvAction = actionBuilder(
  'rdvsp:deconnecter-compte-rdv',
)
  .use(withAuth())
  .use(withMaintenance())
  .execute(
    fromResult(async ({ user }) => {
      const resultat = await deconnecter({
        utilisateurId: UtilisateurCoopId(user.id),
        maintenant: new Date(),
      })

      return resultat.success
        ? { success: true as const, data: undefined }
        : resultat
    }),
  )
