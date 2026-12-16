import { type ReactNode, useId } from 'react'

export const AideContextuelle = ({
  libelle,
  children,
}: {
  libelle: ReactNode
  children: ReactNode
}) => {
  const id = `aide-${useId()}`

  return (
    <>
      <button
        type="button"
        className="fr-btn--tooltip fr-btn"
        id={`bouton-${id}`}
        aria-describedby={id}
      >
        Plus d’information&nbsp;: {libelle}
      </button>
      <span className="fr-tooltip fr-placement" id={id} role="tooltip">
        {children}
      </span>
    </>
  )
}
