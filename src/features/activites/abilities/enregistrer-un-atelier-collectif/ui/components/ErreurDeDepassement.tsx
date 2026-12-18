import type { ReactNode } from 'react'

export const ErreurDeDepassement = ({
  id,
  visible,
  children,
}: {
  id: string
  visible: boolean
  children: ReactNode
}) => (
  <div id={id} role="alert">
    {visible && <p className="fr-error-text fr-mt-4v fr-mb-0">{children}</p>}
  </div>
)
