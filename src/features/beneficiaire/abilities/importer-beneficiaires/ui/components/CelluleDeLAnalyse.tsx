import classNames from 'classnames'
import type { PropsWithChildren } from 'react'

export const CelluleDeLAnalyse = ({
  error,
  children,
}: PropsWithChildren<{ error?: string | null | undefined }>) => (
  <td
    className={classNames(
      Boolean(error) && 'fr-beneficiaire-import-cell-error',
    )}
  >
    {children}
    {Boolean(error) && (
      <span className="fr-display-block fr-text--xs fr-text--regular fr-mb-0">
        {error}
      </span>
    )}
  </td>
)
