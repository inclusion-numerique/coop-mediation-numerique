'use server'

import { withAdmin, withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { RechercherDesCoordinateursValidation } from '@/features/utilisateurs/abilities/lister-les-utilisateurs/action/rechercher-des-coordinateurs.validation'
import { rechercherDesCoordinateurs } from '@/features/utilisateurs/abilities/lister-les-utilisateurs/implementations/prisma/coordinateurs-a-choisir.query'
import { optionDuCoordinateur } from '@/features/utilisateurs/abilities/lister-les-utilisateurs/ui/presenters/coordinateur-a-choisir.presenter'
import { withInput } from '@/libraries/nextjs'

export const rechercherDesCoordinateursAction = actionBuilder(
  'utilisateurs:rechercher-des-coordinateurs',
)
  .use(withAuth())
  .use(withAdmin())
  .use(withInput(RechercherDesCoordinateursValidation))
  .execute(async ({ input: { recherche } }) =>
    (await rechercherDesCoordinateurs({ recherche, limite: 20 })).map(
      optionDuCoordinateur,
    ),
  )
