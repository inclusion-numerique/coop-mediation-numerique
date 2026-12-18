import classNames from 'classnames'
import type { PropsWithChildren } from 'react'

export const AuthCard = ({
  children,
  className,
  id,
}: PropsWithChildren<{ id?: string; className?: string }>) => (
  <div
    className={classNames(
      'carte-d-authentification fr-width-full fr-border fr-border-radius--8',
      className,
    )}
    id={id}
  >
    <div className="fr-mx-auto">{children}</div>
  </div>
)
