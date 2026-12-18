import classNames from 'classnames'
import type { ReactNode } from 'react'
import {
  typeActivitePictograms,
  typeActivitePluralLabels,
} from '@/features/activites/ui/labels/libelles/type-activite.labels'
import { numberToPercentage, numberToString } from '@/libraries/nombre'

export const StatistiqueAccompagnement = ({
  typeActivite,
  count,
  proportion,
  className,
  children,
}: {
  typeActivite: keyof typeof typeActivitePictograms
  count: number
  proportion: number
  className?: string
  children?: ReactNode
}) => {
  const Pictogram = typeActivitePictograms[typeActivite]

  return (
    <div
      className={classNames(
        className,
        'fr-flex fr-align-items-center fr-flex-gap-4v',
      )}
    >
      <div
        className="fr-border-radius--8 fr-background-default--grey fr-flex-shrink-0"
        aria-hidden
        style={{ height: '56px', width: '56px' }}
      >
        <Pictogram width={56} height={56} />
      </div>
      <div className="fr-min-width-0">
        <p className="fr-flex fr-flex-wrap fr-direction-row fr-align-items-baseline fr-mb-0">
          <span className="fr-h4 fr-mb-0">{numberToString(count ?? 0)}</span>
          <span className="fr-ml-2v fr-text--sm fr-mb-0 fr-text-mention--grey ">
            {numberToPercentage(proportion)}
          </span>
          {children}
        </p>
        <p className="fr-text--sm fr-mb-0">
          {typeActivitePluralLabels[typeActivite]}
        </p>
      </div>
    </div>
  )
}
