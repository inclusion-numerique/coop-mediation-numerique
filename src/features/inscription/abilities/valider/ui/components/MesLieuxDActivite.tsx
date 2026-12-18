import Notice from '@codegouvfr/react-dsfr/Notice'
import type { ReactNode } from 'react'
import { IconInSquare } from '@/libraries/ui/components'

export const MesLieuxDActivite = ({
  cartes,
}: {
  cartes: readonly ReactNode[]
}) =>
  cartes.length > 0 ? (
    <>
      <hr className="fr-separator-12v" />
      <div className="fr-flex fr-align-items-center fr-flex-gap-3v fr-mt-12v fr-mb-6v">
        <IconInSquare iconId="ri-home-office-line" size="small" />
        <h2 className="fr-h6 fr-mb-0 fr-text-title--blue-france">
          {cartes.length === 1
            ? 'Mon lieu d’activité'
            : `Mes lieux d’activité · ${cartes.length}`}
        </h2>
      </div>
      <Notice
        className="fr-notice--flex fr-align-items-center fr-mb-6v "
        title={
          <span className="fr-text-default--grey fr-text--regular">
            Vous pourrez gérer vos lieux d’activités plus tard via votre espace.
          </span>
        }
      />
      {cartes.toReversed()}
    </>
  ) : null
