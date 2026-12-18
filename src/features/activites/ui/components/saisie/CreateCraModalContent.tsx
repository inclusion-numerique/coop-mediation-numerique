'use client'

import classNames from 'classnames'
import { useRouter } from 'next/navigation'
import { type ReactNode, useEffect } from 'react'
import { encodeSerializableState } from '@/libraries/etat-encode'
import type { DefaultValues } from '@/libraries/formulaire'
import { routeConstruite } from '@/libraries/nextjs'
import { CalendarIcon, EcosystemIcon } from '@/libraries/pictograms/digital'
import { HumanCooperationIcon } from '@/libraries/pictograms/environment'
import { SittingAtATableIcon, TeacherIcon } from '@/libraries/pictograms/user'
import type { BeneficiaireCraData } from '../../forms/beneficiaire-du-cra.validation'
import type { CraData } from '../../forms/cra.validation'

const ModalNavigationButton = ({
  children,
  pictogram,
  onClick,
  className,
}: {
  children: ReactNode
  pictogram: ReactNode
  className?: string
  onClick?: () => void
}) => (
  <button
    type="button"
    onClick={onClick}
    className={classNames(
      'fr-p-0 fr-mt-4v fr-width-full fr-border-radius--8 fr-border fr-flex fr-link--no-underline',
      className,
    )}
  >
    <span
      className="fr-background-alt--blue-france fr-flex fr-align-items-center fr-p-4v fr-border-radius-left--8"
      aria-hidden
    >
      {pictogram}
    </span>
    <span className="fr-p-5v fr-flex fr-align-items-center fr-align-self-center fr-text--medium fr-height-full">
      {children}
    </span>
  </button>
)

const CreateCraModalContent = ({
  craDefaultValues,
  onClose,
  retour,
  isMediateur,
  isCoordinateur,
}: {
  craDefaultValues?: DefaultValues<CraData> & {
    readonly beneficiaire?: DefaultValues<BeneficiaireCraData>
    readonly participants?: DefaultValues<BeneficiaireCraData>[]
  }
  onClose: () => void
  retour?: string | undefined
  isMediateur: boolean
  isCoordinateur: boolean
}) => {
  const { push, prefetch } = useRouter()
  const navigateTo = (path: string) => {
    push(
      routeConstruite(
        `${path}${parametresDuLien(
          craDefaultValues
            ? [`v=${encodeSerializableState(craDefaultValues)}`]
            : [],
          retour,
        )}`,
      ),
    )
    onClose()
  }

  useEffect(() => {
    prefetch('/coop/mes-activites/cra/individuel')
    prefetch('/coop/mes-activites/cra/collectif')
  }, [prefetch])

  return (
    <>
      <p>Quel type d’activité avez-vous réalisé&nbsp;?</p>
      {isMediateur && isCoordinateur && (
        <div className="fr-mt-8v fr-text-mention--grey fr-flex fr-flex-gap-2v fr-align-items-center">
          <span className="ri-service-line" aria-hidden="true" />
          <span className="fr-text--xs fr-text--uppercase fr-text--bold fr-mb-0">
            Activités de médiation numérique
          </span>
        </div>
      )}
      {isMediateur && (
        <>
          <ModalNavigationButton
            pictogram={<SittingAtATableIcon width={56} height={56} />}
            onClick={() => navigateTo('/coop/mes-activites/cra/individuel')}
          >
            Accompagnement individuel
          </ModalNavigationButton>
          <ModalNavigationButton
            pictogram={<TeacherIcon width={56} height={56} />}
            onClick={() => navigateTo('/coop/mes-activites/cra/collectif')}
          >
            Atelier collectif
          </ModalNavigationButton>
        </>
      )}
      {isMediateur && isCoordinateur && (
        <div className="fr-mt-8v fr-text-mention--grey fr-flex fr-flex-gap-2v fr-align-items-center">
          <span className="ri-group-2-line" aria-hidden="true" />
          <span className="fr-text--xs fr-text--uppercase fr-text--bold fr-mb-0">
            Activités de coordination
          </span>
        </div>
      )}
      {isCoordinateur && (
        <>
          <ModalNavigationButton
            pictogram={<EcosystemIcon width={56} height={56} />}
            onClick={() => navigateTo('/coop/mes-activites/cra/animation')}
          >
            <span className="fr-text--left">
              Animation (aide, réunion, moment d’échanges...)
              <span className="fr-display-block fr-text--sm fr-text--regular fr-text-mention--grey fr-mb-0">
                Soutenir au quotidien les professionnels de la médiation
                numérique et leurs structures en leur apportant des informations
                clés.
              </span>
            </span>
          </ModalNavigationButton>
          <ModalNavigationButton
            pictogram={<CalendarIcon width={56} height={56} />}
            onClick={() => navigateTo('/coop/mes-activites/cra/evenement')}
          >
            <span className="fr-text--left">
              Évènement
              <span className="fr-display-block fr-text--sm fr-text--regular fr-text-mention--grey fr-mb-0">
                Événements que vous avez organisé ou auxquels vous avez
                participé autour de l'inclusion numérique.
              </span>
            </span>
          </ModalNavigationButton>
          <ModalNavigationButton
            pictogram={<HumanCooperationIcon width={56} height={56} />}
            onClick={() => navigateTo('/coop/mes-activites/cra/partenariat')}
          >
            <span className="fr-text--left">
              Partenariat
              <span className="fr-display-block fr-text--sm fr-text--regular fr-text-mention--grey fr-mb-0">
                Partenariats mis en place avec les acteurs du territoire pour
                développer des collaborations et renforcer le maillage et les
                synergies locales.
              </span>
            </span>
          </ModalNavigationButton>
        </>
      )}
    </>
  )
}

const parametresDuLien = (
  parametres: readonly string[],
  retour: string | undefined,
): string => {
  const tous = retour
    ? [...parametres, `retour=${encodeURIComponent(retour)}`]
    : parametres
  return tous.length > 0 ? `?${tous.join('&')}` : ''
}

export default CreateCraModalContent
