'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { LieuxAAjouterValidation } from '@/features/lieux-activite/abilities/ajouter-des-lieux-activite/action/ajouter-des-lieux-activite.validation'
import { depuisLePanier } from '@/features/lieux-activite/abilities/ajouter-des-lieux-activite/action/panier.transfer'
import { ajouterDesLieuxActivite } from '@/features/lieux-activite/abilities/ajouter-des-lieux-activite/domain/ajouter-des-lieux-activite'
import { trouverStructuresCarto } from '@/features/lieux-activite/abilities/ajouter-des-lieux-activite/implementations/entrepot/trouver-structures-carto.query'
import { rattacherAuxLieux } from '@/features/lieux-activite/abilities/ajouter-des-lieux-activite/implementations/prisma/ajouter-des-lieux-activite.mutation'
import { lireLieuxDejaRattaches } from '@/features/lieux-activite/abilities/ajouter-des-lieux-activite/implementations/prisma/lieux-deja-rattaches.query'
import {
  etatDuLieu,
  lieuPorteurDeLaCarto,
  nouvelIdentifiantDeLieu,
} from '@/features/lieux-activite/abilities/ajouter-des-lieux-activite/implementations/prisma/situation-du-lieu.query'
import { MediateurId } from '@/features/lieux-activite/domain/identifiants/mediateur-id'
import { UtilisateurId } from '@/features/lieux-activite/domain/identifiants/utilisateur-id'
import { lieuxAuMemeEndroit } from '@/features/lieux-activite/implementations/prisma/lieux-au-meme-endroit.query'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

export const ajouterDesLieuxActiviteAction = actionBuilder(
  'lieux-activite:ajouter-des-lieux-activite',
)
  .use(withAuth())
  .use(withMaintenance())
  .use(withInput(LieuxAAjouterValidation))
  .execute(
    fromResult(async ({ user, input }) => {
      const ajout = await ajouterDesLieuxActivite({
        lireLieuxDejaRattaches,
        trouverStructuresCarto,
        etatDuLieu,
        lieuPorteurDeLaCarto,
        lieuxAuMemeEndroit,
        nouvelIdentifiantDeLieu,
        rattacherAuxLieux,
      })({
        demandes: depuisLePanier(input.lieux),
        utilisateurId: UtilisateurId(user.id),
        mediateurId:
          user.mediateur == null ? null : MediateurId(user.mediateur.id),
        maintenant: new Date(),
      })

      return ajout.success
        ? success({ lieux: ajout.data.lieuxRattaches })
        : ajout
    }),
  )
