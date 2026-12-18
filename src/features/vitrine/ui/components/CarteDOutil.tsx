import type { ReactNode } from 'react'

export const CarteDOutil = ({
  illustration,
  lien,
  children,
}: {
  illustration: ReactNode
  lien: ReactNode
  children: ReactNode
}) => (
  <div className="fr-col-lg-4 fr-col-md-6 fr-col-12">
    <div className="fr-background-default--grey fr-border-radius--16 fr-px-md-9v fr-py-md-10v fr-px-6v fr-py-8v fr-height-full fr-flex fr-direction-column">
      {illustration}
      <div className="fr-my-3w">{children}</div>
      <span className="fr-mt-auto">{lien}</span>
    </div>
  </div>
)
