import classNames from 'classnames'
import type { ReactNode } from 'react'
import type { Pictogram } from '@/libraries/pictograms'

type ListCardProps = {
  pictogram: Pictogram
  contentTop: ReactNode
  contentBottom: ReactNode
  actions?: ReactNode
  enlargeButton?: boolean
  enlargeLink?: boolean
  stacked?: boolean
  firstOfStack?: boolean | undefined
  lastOfStack?: boolean | undefined
  footer?: ReactNode
}

const ListCard = ({
  actions,
  contentBottom,
  contentTop,
  pictogram: Pictogram,
  enlargeButton,
  enlargeLink,
  stacked,
  firstOfStack,
  lastOfStack,
  footer,
}: ListCardProps) => (
  <div
    className={classNames(
      'fr-border fr-p-4v fr-grid-row fr-flex-gap-2v fr-align-items-center fr-width-full fr-text--left',
      {
        'fr-enlarge-button': enlargeButton,
        'fr-enlarge-link': enlargeLink,
        'fr-mt-4v': !stacked || firstOfStack,
        'fr-mt-minus-1px': stacked && !firstOfStack,
        'fr-border-radius--8': !stacked,
        'fr-border-radius-top--8': stacked && firstOfStack,
        'fr-border-radius-bottom--8': stacked && lastOfStack,
      },
    )}
  >
    <div className="fr-flex fr-col fr-min-width-0 fr-flex-gap-4v fr-align-items-center">
      <div
        className="fr-background-alt--blue-france fr-p-1v fr-border-radius--8 fr-flex fr-flex-shrink-0"
        aria-hidden
      >
        <Pictogram width={36} height={36} />
      </div>
      <div className="fr-flex-grow-1 fr-min-width-0">
        <div className="fr-text--xs fr-text-mention--grey fr-mb-0">
          {contentTop}
        </div>
        <div className="fr-flex fr-flex-wrap fr-align-items-center fr-justify-content-start fr-text--sm fr-text--medium fr-mb-0">
          {contentBottom}
        </div>
        {Boolean(footer) && footer}
      </div>
    </div>
    <div className="fr-text--sm fr-text-mention--grey fr-mb-0 fr-col-12 fr-col-lg-3 fr-flex fr-justify-content-end fr-align-items-center">
      {actions}
    </div>
  </div>
)

export default ListCard
