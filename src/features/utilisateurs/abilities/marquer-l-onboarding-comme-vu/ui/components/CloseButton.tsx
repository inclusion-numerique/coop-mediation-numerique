'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import {
  type MesureDeLOnboarding,
  mesureDeLOnboarding,
} from '../presenters/mesure-de-l-onboarding.presenter'

const mesurerLOnboarding: Mesurer<MesureDeLOnboarding> = mesurer

export const CloseButton = ({ closeHref }: { closeHref: string }) => (
  <Button
    className="onboarding__fermer fr-position-absolute"
    iconId="fr-icon-close-line"
    priority="secondary"
    title="Fermer"
    aria-label="Fermer"
    linkProps={{
      href: closeHref,
      onClick: () => mesurerLOnboarding(mesureDeLOnboarding(false)),
    }}
  />
)
