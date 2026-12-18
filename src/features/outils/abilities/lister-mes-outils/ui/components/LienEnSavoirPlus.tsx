'use client'

import type { FrIconClassName, RiIconClassName } from '@codegouvfr/react-dsfr'
import Button from '@codegouvfr/react-dsfr/Button'
import type { ReactNode } from 'react'
import { hrefDeLOutil } from '@/features/outils/ui/presenters/liens.presenter'
import {
  type MesureDesOutils,
  mesureDuLienEnSavoirPlus,
} from '@/features/outils/ui/presenters/mesures-des-outils.presenter'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'

const mesurerLesOutils: Mesurer<MesureDesOutils> = mesurer

export const LienEnSavoirPlus = ({
  slug,
  title,
  actionButton,
}: {
  slug: string
  title: string
  actionButton?:
    | {
        title?: string
        children?: ReactNode
        iconId?: FrIconClassName | RiIconClassName
      }
    | undefined
}) => (
  <Button
    priority="tertiary no outline"
    size="small"
    title={`En savoir plus à propos de ${title}`}
    linkProps={{
      href: hrefDeLOutil(slug),
      onClick: () => mesurerLesOutils(mesureDuLienEnSavoirPlus(slug)),
    }}
    iconId="fr-icon-information-line"
    {...actionButton}
  >
    {actionButton?.children ?? (
      <>
        En savoir plus
        <span className="fr-sr-only"> à propos de {title}</span>
      </>
    )}
  </Button>
)
