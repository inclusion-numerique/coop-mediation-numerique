import classNames from 'classnames'
import type { ReactNode } from 'react'

export const Element = ({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) => (
  <li
    className={classNames(
      'fr-mb-0 fr-ml-1v fr-text--sm fr-text--medium',
      className,
    )}
  >
    <div className="fr-flex fr-flex-gap-1v">{children}</div>
  </li>
)
