'use server'

import { withAdmin, withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { RechercherDesComptesAFusionnerValidation } from '@/features/utilisateurs/abilities/rechercher-des-comptes-a-fusionner/action/rechercher-des-comptes-a-fusionner.validation'
import { rechercherDesComptesAFusionner } from '@/features/utilisateurs/abilities/rechercher-des-comptes-a-fusionner/implementations/prisma/rechercher-des-comptes-a-fusionner.query'
import { withInput } from '@/libraries/nextjs'

export const rechercherDesComptesAFusionnerAction = actionBuilder(
  'utilisateurs:rechercher-des-comptes-a-fusionner',
)
  .use(withAuth())
  .use(withAdmin())
  .use(withInput(RechercherDesComptesAFusionnerValidation))
  .execute(({ input }) => rechercherDesComptesAFusionner(input))
