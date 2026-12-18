'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { marquerLOnboardingCommeVu } from '@/features/utilisateurs/abilities/marquer-l-onboarding-comme-vu/implementations/prisma/marquer-l-onboarding-comme-vu.mutation'

export const marquerLOnboardingCommeVuAction = actionBuilder(
  'utilisateurs:marquer-l-onboarding-comme-vu',
)
  .use(withAuth())
  .use(withMaintenance())
  .execute(({ user }) =>
    marquerLOnboardingCommeVu({
      utilisateurId: user.id,
      maintenant: new Date(),
    }),
  )
