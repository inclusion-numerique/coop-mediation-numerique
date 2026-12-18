import classNames from 'classnames'
import type { PropsWithChildren, ReactNode } from 'react'

const AdministrationInfoCard = ({
  id,
  title,
  actions,
  children,
  className,
}: PropsWithChildren<{
  id?: string
  title?: ReactNode
  actions?: ReactNode
  className?: string
}>) => (
  <div
    id={id}
    className={classNames(
      'fr-border-radius--8 fr-border fr-pt-8v fr-px-4v fr-px-md-8v fr-pb-10v fr-mb-6v',
      className,
    )}
  >
    {(title || actions) && (
      <div className="fr-flex fr-justify-content-space-between fr-flex-wrap fr-items-center fr-mb-4v fr-flex-gap-4v">
        {title && <h2 className="fr-h6 fr-mb-0">{title}</h2>}
        {actions}
      </div>
    )}
    {children}
  </div>
)

export default AdministrationInfoCard
