'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { communesDesLieux } from '@/features/lieux-activite/abilities/lister-les-lieux-du-departement/implementations/prisma/communes-des-lieux.query'
import { RechercherDesCommunesDuReseauValidation } from '@/features/mon-reseau/action/rechercher-des-communes-du-reseau.validation'
import { optionsRecherchees } from '@/libraries/etat-d-url'
import { withInput } from '@/libraries/nextjs'

const rechercherDansLeDepartement = actionBuilder(
  'mon-reseau:rechercher-des-communes-du-reseau',
)
  .use(withAuth())
  .use(withInput(RechercherDesCommunesDuReseauValidation))
  .execute(async ({ input: { departement, recherche } }) =>
    optionsRecherchees(
      await communesDesLieux({ departementCode: departement }),
      recherche,
    ),
  )

export const rechercherDesCommunesDuReseauAction = async (
  departement: string,
  input: { recherche: string },
) => rechercherDansLeDepartement({ ...input, departement })
