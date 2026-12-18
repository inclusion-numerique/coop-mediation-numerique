import type { PropsWithChildren } from 'react'
import { marquerLOnboardingCommeVuAction } from '@/app/_actions/utilisateurs/marquer-l-onboarding-comme-vu.action'
import { MARQUER_L_ONBOARDING_COMME_VU_ACTION_KEY } from '@/features/utilisateurs/abilities/marquer-l-onboarding-comme-vu/action/marquer-l-onboarding-comme-vu.key'
import { OnboardingLayout } from '@/features/utilisateurs/abilities/marquer-l-onboarding-comme-vu/ui/layouts/OnboardingLayout'
import { ActionBinder } from '@/libraries/nextjs/injection'

const Layout = ({ children }: PropsWithChildren) => (
  <OnboardingLayout>
    <ActionBinder
      bind={MARQUER_L_ONBOARDING_COMME_VU_ACTION_KEY}
      to={marquerLOnboardingCommeVuAction}
    >
      {children}
    </ActionBinder>
  </OnboardingLayout>
)

export default Layout
