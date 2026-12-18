import type { ReactNode } from 'react'

export const FormatDExportDesStatistiques = ({
  icone,
  titre,
  children,
}: {
  icone: string
  titre: string
  children: ReactNode
}) => (
  <div className="fr-border fr-py-4v fr-px-6v fr-flex fr-flex-wrap fr-align-items-center fr-flex-gap-4v fr-flex-grow-1 fr-mt-4v fr-border-radius--8">
    <div
      className="fr-background-alt--blue-france fr-p-3v fr-border-radius--8 fr-flex"
      aria-hidden="true"
    >
      <div className={`${icone} fr-line-height-1 fr-text-label--blue-france`} />
    </div>
    <p className="fr-flex fr-align-items-center fr-justify-content-start fr-text--medium fr-mb-0 fr-flex-grow-1">
      {titre}
    </p>
    {children}
  </div>
)
