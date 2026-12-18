'use server'

import { withAdmin, withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { AjouterUnMembreValidation } from '@/features/equipe/abilities/ajouter-un-membre/action/ajouter-un-membre.validation'
import { ajouterUnMembre } from '@/features/equipe/abilities/ajouter-un-membre/domain/ajouter-un-membre'
import { enregistrerLAdhesion } from '@/features/equipe/abilities/ajouter-un-membre/implementations/prisma/enregistrer-l-adhesion.mutation'
import {
  coordinateurExiste,
  lireLUtilisateurAAjouter,
} from '@/features/equipe/abilities/ajouter-un-membre/implementations/prisma/utilisateur-a-ajouter.query'
import { CoordinateurId, UtilisateurId } from '@/features/equipe/domain'
import { lireLesAdhesionsDeLaPaire } from '@/features/equipe/implementations/prisma/adhesion.query'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

export const ajouterUnMembreAction = actionBuilder('equipe:ajouter-un-membre')
  .use(withAuth())
  .use(withAdmin())
  .use(withInput(AjouterUnMembreValidation))
  .execute(
    fromResult(async ({ user, input }) => {
      const ajout = await ajouterUnMembre({
        lireLUtilisateurAAjouter,
        coordinateurExiste,
        lireLesAdhesionsDeLaPaire,
        enregistrerLAdhesion,
      })({
        utilisateurId: UtilisateurId(input.utilisateurId),
        coordinateurId: CoordinateurId(input.coordinateurId),
        auteurId: UtilisateurId(user.id),
      })
      return ajout.success ? success(undefined) : ajout
    }),
  )
