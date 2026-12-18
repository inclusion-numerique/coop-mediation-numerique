import classNames from 'classnames'
import { type ReactNode, useId } from 'react'
import { ErreurDeDepassement } from './ErreurDeDepassement'

export const Serie = ({
  titre,
  className,
  depassement,
  erreur,
  children,
}: {
  titre: string
  className?: string
  depassement: boolean
  erreur: string
  children: ReactNode
}) => {
  const erreurId = useId()

  return (
    <fieldset
      className={classNames('fr-fieldset--neutre fr-mt-6v', className)}
      aria-describedby={erreurId}
    >
      <legend
        className={classNames(
          'fr-text--medium fr-mb-1v',
          depassement && 'fr-text-default--error',
        )}
      >
        {titre}
      </legend>
      <div className="fr-display-flow-root">{children}</div>
      <ErreurDeDepassement id={erreurId} visible={depassement}>
        {erreur}
      </ErreurDeDepassement>
    </fieldset>
  )
}
