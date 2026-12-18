'use server'

import { withAdmin, withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { rechercherEmployeuse } from '@/features/employeuse/implementations/prisma/rechercher-employeuse.query'
import { employeuseAffichage } from '@/features/employeuse/ui/presenters/employeuse.presenter'
import { RechercherDesEmployeusesValidation } from '@/features/utilisateurs/abilities/lister-les-utilisateurs/action/rechercher-des-employeuses.validation'
import { withInput } from '@/libraries/nextjs'

export const rechercherDesEmployeusesAction = actionBuilder(
  'utilisateurs:rechercher-des-employeuses',
)
  .use(withAuth())
  .use(withAdmin())
  .use(withInput(RechercherDesEmployeusesValidation))
  .execute(async ({ input: { recherche } }) => {
    const { employeuses } = await rechercherEmployeuse({
      recherche,
      limite: 20,
    })

    return employeuses.map((employeuse) => {
      const affichage = employeuseAffichage(employeuse)
      return {
        value: String(affichage.id),
        label: [affichage.nom, affichage.commune].filter(Boolean).join(' · '),
      }
    })
  })
