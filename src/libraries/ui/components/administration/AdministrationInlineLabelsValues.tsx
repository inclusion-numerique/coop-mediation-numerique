import classNames from 'classnames'
import { Fragment, type ReactNode } from 'react'
import { onlyDefinedAndNotNull } from '@/libraries/collections'
import { estDuTexte } from '../est-du-texte'

export type LabelAndValue = {
  label: ReactNode
  value: ReactNode
}

const AdministrationInlineLabelsValues = ({
  items,
  className,
}: {
  items: (LabelAndValue | undefined | null)[]
  className?: string
}) => (
  <div
    className={classNames(
      'fr-display-grid fr-grid-cols-auto-1fr fr-grid-gap-2v-4v',
      className,
    )}
  >
    {items.filter(onlyDefinedAndNotNull).map(({ label, value }, index) => (
      <Fragment key={index}>
        <p className="fr-text--sm fr-mb-0">
          <strong>{label}&nbsp;:</strong>
        </p>
        {estDuTexte(value) ? (
          <p className="fr-mb-0 fr-min-width-0 fr-text--break-anywhere">
            {value}
          </p>
        ) : (
          <div className="fr-min-width-0 fr-text--break-anywhere">{value}</div>
        )}
      </Fragment>
    ))}
  </div>
)

export default AdministrationInlineLabelsValues
