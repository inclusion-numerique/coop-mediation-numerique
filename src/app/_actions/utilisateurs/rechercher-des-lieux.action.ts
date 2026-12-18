'use server'

import { withAdmin, withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { rechercherDesLieuxAChoisir } from '@/features/lieux-activite/abilities/lister-les-options-de-lieux/implementations/prisma/lieux-a-choisir.query'
import { RechercherDesLieuxValidation } from '@/features/utilisateurs/abilities/lister-les-utilisateurs/action/rechercher-des-lieux.validation'
import { withInput } from '@/libraries/nextjs'

export const rechercherDesLieuxAction = actionBuilder(
  'utilisateurs:rechercher-des-lieux',
)
  .use(withAuth())
  .use(withAdmin())
  .use(withInput(RechercherDesLieuxValidation))
  .execute(({ input: { recherche } }) =>
    rechercherDesLieuxAChoisir({ recherche, limite: 20 }),
  )
