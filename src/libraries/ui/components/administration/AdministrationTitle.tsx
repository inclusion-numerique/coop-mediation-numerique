import type { ButtonProps } from '@codegouvfr/react-dsfr/Button'
import type { PropsWithChildren, ReactNode } from 'react'
import IconInSquare from '@/libraries/ui/components/IconInSquare'

const AdministrationTitle = ({
  icon,
  children,
  actions,
}: PropsWithChildren<{
  icon?: ButtonProps.IconOnly['iconId']
  actions?: ReactNode
}>) => (
  <div className="fr-flex fr-flex-wrap fr-align-items-center fr-flex-gap-3v fr-my-6v">
    {icon ? <IconInSquare iconId={icon} size="medium" /> : null}
    <h1 className="fr-h3 fr-mb-0 fr-min-width-0 fr-text-title--blue-france">
      {children}
    </h1>
    {actions != null && (
      <div className="fr-flex-grow-1 fr-flex fr-direction-column fr-align-items-end">
        {actions}
      </div>
    )}
  </div>
)

export default AdministrationTitle
