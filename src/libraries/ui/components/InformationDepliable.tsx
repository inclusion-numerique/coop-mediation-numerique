'use client'

import classNames from 'classnames'
import {
  createContext,
  type PropsWithChildren,
  type ReactNode,
  use,
  useId,
  useState,
} from 'react'
import { estDuTexte } from './est-du-texte'

type EtatDeLInformation = {
  readonly id: string
  readonly ouverte: boolean
  readonly basculer: () => void
}

const InformationContext = createContext<EtatDeLInformation | null>(null)

const useInformation = (): EtatDeLInformation => {
  const etat = use(InformationContext)
  if (etat === null) {
    throw new Error(
      'Le bouton et le texte d’information se placent dans un InformationDepliable',
    )
  }
  return etat
}

export const InformationDepliable = ({ children }: PropsWithChildren) => {
  const id = `information-${useId()}`
  const [ouverte, setOuverte] = useState(false)

  return (
    <InformationContext
      value={{ id, ouverte, basculer: () => setOuverte(!ouverte) }}
    >
      {children}
    </InformationContext>
  )
}

const ICONES = {
  information: 'ri-information-line',
  question: 'ri-question-line',
} as const

export const BoutonDInformation = ({
  libelle,
  icone = 'information',
  className,
}: {
  libelle: ReactNode
  icone?: keyof typeof ICONES
  className?: string
}) => {
  const { id, ouverte, basculer } = useInformation()

  return (
    <button
      type="button"
      className={classNames(
        'fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-px-1v fr-ml-1v fr-flex-shrink-0 fr-no-print',
        className,
      )}
      aria-expanded={ouverte}
      aria-controls={id}
      onClick={basculer}
    >
      <span className={classNames(ICONES[icone], 'fr-text--lg')} aria-hidden />
      <span className="fr-sr-only">{libelle}</span>
    </button>
  )
}

export const TexteDInformation = ({
  className,
  children,
}: PropsWithChildren<{ className?: string }>) => {
  const { id, ouverte } = useInformation()
  const Balise = estDuTexte(children) ? 'p' : 'div'

  return (
    <Balise
      id={id}
      hidden={!ouverte}
      className={classNames(
        'fr-text--sm fr-text--regular fr-text-mention--grey fr-mb-0 fr-pt-1w',
        className,
      )}
    >
      {children}
    </Balise>
  )
}
