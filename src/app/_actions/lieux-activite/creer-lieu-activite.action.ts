'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { nouveauLieu } from '@/features/lieux-activite/abilities/creer-lieu-activite/action/saisie-du-lieu.transfer'
import { creerLieuActivite } from '@/features/lieux-activite/abilities/creer-lieu-activite/domain/creer-lieu-activite'
import { enregistrerLieuActivite } from '@/features/lieux-activite/abilities/creer-lieu-activite/implementations/prisma/enregistrer-lieu-activite.mutation'
import { CreerLieuActiviteValidation } from '@/features/lieux-activite/action/creer-lieu-activite.validation'
import { LieuId } from '@/features/lieux-activite/domain/identifiants/lieu-id'
import { MediateurId } from '@/features/lieux-activite/domain/identifiants/mediateur-id'
import { UtilisateurId } from '@/features/lieux-activite/domain/identifiants/utilisateur-id'
import { lieuxAuMemeEndroit } from '@/features/lieux-activite/implementations/prisma/lieux-au-meme-endroit.query'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

export const creerUnLieuActiviteAction = actionBuilder(
  'lieux-activite:creer-lieu-activite',
)
  .use(withAuth())
  .use(withMaintenance())
  .use(withInput(CreerLieuActiviteValidation))
  .execute(
    fromResult(async ({ user, input }) => {
      const maintenant = new Date()
      const creation = await creerLieuActivite({
        lieuxAuMemeEndroit,
        enregistrer: enregistrerLieuActivite,
      })({
        lieu: nouveauLieu(
          input,
          UtilisateurId(user.id),
          maintenant,
          LieuId(crypto.randomUUID()),
        ),
        mediateurId:
          user.mediateur == null ? null : MediateurId(user.mediateur.id),
        maintenant,
      })

      return creation.success
        ? success({ id: creation.data.destination.id })
        : creation
    }),
  )
