import type { FrIconClassName, RiIconClassName } from '@codegouvfr/react-dsfr'
import Badge from '@codegouvfr/react-dsfr/Badge'
import Button from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import type { ReactNode } from 'react'
import { hrefDeLOutil } from '@/features/outils/ui/presenters/liens.presenter'
import type { Pictogram } from '@/libraries/pictograms'

export const CardOutil = ({
  pictogram: Pictogram,
  title,
  slug,
  accessUrl,
  children,
  isNew,
  topRight,
  actionButton,
}: {
  pictogram: Pictogram
  title: string
  slug?: string | undefined
  accessUrl: string
  children: ReactNode
  isNew?: boolean
  topRight?: ReactNode
  actionButton?: {
    title?: string
    children?: ReactNode
    iconId?: FrIconClassName | RiIconClassName
  }
}) => (
  <div className="fr-border-radius--16 fr-border fr-height-full fr-flex fr-direction-column">
    <div
      className={classNames(
        'fr-flex fr-direction-column fr-direction-md-row fr-align-items-md-center fr-align-items-xl-start fr-flex-gap-6v fr-height-full fr-direction-xl-column fr-p-8v',
      )}
    >
      <div
        className="fr-flex fr-flex-wrap fr-flex-gap-4v fr-justify-content-space-between fr-align-items-center"
        style={{ alignSelf: 'stretch' }}
      >
        <Pictogram
          className="fr-border-radius--16 fr-p-3v"
          style={{
            backgroundColor: 'var(--blue-france-alt-light--action-low-dark)',
          }}
          width={66}
          height={66}
          aria-hidden
        />
        {isNew && (
          <div>
            <Badge small severity="new">
              Intégration disponible&nbsp;!
            </Badge>
          </div>
        )}
        {topRight && <div>{topRight}</div>}
      </div>
      <div className="fr-flex-grow-1">
        <h3 className="fr-h6 fr-mb-2v">{title}</h3>
        <p className="fr-mb-0 fr-text-mention--grey">{children}</p>
      </div>
    </div>
    <hr className="fr-separator-1px" />
    <div
      className={classNames(
        'fr-px-8v fr-py-6v fr-flex fr-flex-wrap fr-flex-gap-2v',
        slug == null
          ? 'fr-justify-content-end'
          : 'fr-justify-content-space-between',
      )}
    >
      {slug != null && (
        <Button
          priority="tertiary no outline"
          size="small"
          title={`En savoir plus à propos de ${title}`}
          linkProps={{ href: hrefDeLOutil(slug) }}
          iconId="fr-icon-information-line"
          {...actionButton}
        >
          {actionButton?.children ?? (
            <>
              En savoir plus
              <span className="fr-sr-only"> à propos de {title}</span>
            </>
          )}
        </Button>
      )}
      <Button
        priority="tertiary no outline"
        size="small"
        title={`Accéder au service ${title}`}
        linkProps={{
          href: accessUrl,
          target: '_blank',
          rel: 'noreferrer',
        }}
      >
        Accéder<span className="fr-sr-only"> au service {title}</span>
      </Button>
    </div>
  </div>
)
