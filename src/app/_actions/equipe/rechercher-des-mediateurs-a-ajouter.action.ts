'use server'

import { withAdmin, withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { RechercherDesMediateursAAjouterValidation } from '@/features/equipe/abilities/ajouter-un-membre/action/rechercher-des-mediateurs-a-ajouter.validation'
import { mediateursAAjouter } from '@/features/equipe/abilities/ajouter-un-membre/implementations/prisma/mediateurs-a-ajouter.query'
import { withInput } from '@/libraries/nextjs'

export const rechercherDesMediateursAAjouterAction = actionBuilder(
  'equipe:rechercher-des-mediateurs-a-ajouter',
)
  .use(withAuth())
  .use(withAdmin())
  .use(withInput(RechercherDesMediateursAAjouterValidation))
  .execute(({ input }) => mediateursAAjouter(input))
