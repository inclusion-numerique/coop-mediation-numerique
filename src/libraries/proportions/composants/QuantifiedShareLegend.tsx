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
  <div
    className={classNames(
      'fr-width-full fr-px-0',
      'proportions proportions--legende',
      className,
    )}
  >
    {quantifiedShares.map(({ label, count, proportion }, index) => {
      return (
        <div key={label} className={'proportions__ligne'}>
          <span
            className="ri-circle-fill"
            style={{ color: colors[index % colors.length] }}
            aria-hidden
          />
          <span className={classNames('fr-text--sm', 'proportions__libelle')}>
            {label}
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
            {numberToPercentage(proportion)}
          </span>
        </div>
      )
    })}
  </div>
)
