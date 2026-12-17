'use client'

import classNames from 'classnames'
import { numberToPercentage, numberToString } from '@/libraries/nombre'
import type { QuantifiedShare } from '@/libraries/proportions/quantified-share'

export const QuantifiedShareLegend = ({
  colors,
  quantifiedShares,
  className,
}: {
  colors: string[]
  quantifiedShares: QuantifiedShare[]
  className?: string | undefined
}) => (
  <ul
    className={classNames(
      'fr-raw-list fr-width-full fr-px-0 fr-mb-0',
      'proportions proportions--legende',
      className,
    )}
  >
    {quantifiedShares.map(({ label, count, proportion }, index) => {
      return (
        <li key={label} className="proportions__ligne">
          <span
            className="ri-circle-fill"
            style={{ color: colors[index % colors.length] }}
            aria-hidden
          />
          <span className={classNames('fr-text--sm', 'proportions__libelle')}>
            {label}
            <span className="fr-sr-only">&nbsp;:</span>
          </span>
          <span
            className={classNames(
              'fr-text--sm fr-text--bold fr-text--nowrap',
              'proportions__nombre',
            )}
          >
            {numberToString(count ?? 0)}
          </span>
          <span
            className={classNames(
              'fr-text--sm fr-text--medium fr-text-mention--grey fr-text--nowrap',
              'proportions__proportion',
            )}
          >
            <span className="fr-sr-only">soit </span>
            {numberToPercentage(proportion)}
          </span>
        </li>
      )
    })}
  </ul>
)
