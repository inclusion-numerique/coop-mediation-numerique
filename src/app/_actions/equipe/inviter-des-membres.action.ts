'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { InviterDesMembresValidation } from '@/features/equipe/abilities/inviter-des-membres/action/inviter-des-membres.validation'
import { inviterDesMembres } from '@/features/equipe/abilities/inviter-des-membres/domain/inviter-des-membres'
import { enregistrerLesInvitations } from '@/features/equipe/abilities/inviter-des-membres/implementations/prisma/enregistrer-les-invitations.mutation'
import { lireLExistant } from '@/features/equipe/abilities/inviter-des-membres/implementations/prisma/existant.query'
import { inviteurDe } from '@/features/equipe/abilities/inviter-des-membres/implementations/session/inviteur.query'
import { Courriel, UtilisateurId } from '@/features/equipe/domain'
import { envoyerUneInvitation } from '@/features/equipe/implementations/email'
import { lireLeCoordinateur } from '@/features/equipe/implementations/prisma/coordinateur.query'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

export const inviterDesMembresAction = actionBuilder(
  'equipe:inviter-des-membres',
)
  .use(withAuth())
  .use(withMaintenance())
  .use(withInput(InviterDesMembresValidation))
  .execute(
    fromResult(async ({ user, input }) => {
      const invitations = await inviterDesMembres({
        lireLeCoordinateur,
        lireLExistant,
        enregistrerLesInvitations,
        envoyerUneInvitation,
      })({
        inviteur: inviteurDe(user),
        candidats: input.emails.map(Courriel),
        auteurId: UtilisateurId(user.id),
        maintenant: new Date(),
      })
      return invitations.success
        ? success({
            envoyees: invitations.data.envoyees,
            ecartees: invitations.data.ecartees,
            echecs: invitations.data.echecs,
          })
        : invitations
    }),
  )
