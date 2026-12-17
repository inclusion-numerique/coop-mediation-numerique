import classNames from 'classnames'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { lienDuLieuDansLaCartographie } from '@/features/lieux-activite/ui/presenters/liens-de-la-cartographie.presenter'
import {
  BoutonDInformation,
  InformationDepliable,
  TexteDInformation,
} from '@/libraries/ui/components'
import type { StatutCartographie } from '../presenters/statut-cartographie.presenter'

const EtatExplique = ({
  nom,
  explication,
  children,
}: {
  nom: string
  explication: ReactNode
  children: ReactNode
}) => (
  <InformationDepliable>
    <span className="fr-flex fr-align-items-center">
      {children}
      <BoutonDInformation
        icone="question"
        className="fr-lieu-activite-card__au-dessus fr-my-n1v"
        libelle={
          <>
            Plus d’information à propos de l’état sur la cartographie de {nom}
          </>
        }
      />
    </span>
    <TexteDInformation className="fr-lieu-activite-card__explication">
      {explication}
    </TexteDInformation>
  </InformationDepliable>
)

const CartographyIndicator = ({
  nom,
  status,
  structureCartographieNationaleId,
  className,
}: {
  nom: string
  status: StatutCartographie
  structureCartographieNationaleId?: string | null
  className?: string
}) => {
  if (status === 'visible' && structureCartographieNationaleId) {
    return (
      <Link
        className={classNames(
          'fr-tag fr-tag--sm',
          'fr-tag--carto-visible',
          className,
        )}
        href={lienDuLieuDansLaCartographie({
          structureCartographieNationaleId,
        })}
        target="_blank"
        rel="noreferrer"
      >
        <span
          className="fr-icon-france-fill fr-icon--sm fr-mr-1v"
          aria-hidden
        />
        Voir sur la cartographie
        <span className="fr-sr-only">&nbsp;: {nom}</span>
      </Link>
    )
  }

  if (status === 'pending') {
    return (
      <EtatExplique
        nom={nom}
        explication={
          <>
            Ce lieu d'activité sera visible sur la cartographie nationale dans
            un délai de 24h.
          </>
        }
      >
        <span className="fr-tag fr-tag--sm fr-tag--carto-en-attente">
          <span className="ri-loader-2-line fr-mr-1v" aria-hidden />
          En cours d'ajout sur la cartographie
        </span>
      </EtatExplique>
    )
  }

  if (status === 'updating' && structureCartographieNationaleId) {
    return (
      <EtatExplique
        nom={nom}
        explication={
          <>
            Les informations du lieu sont en cours de mise à jour, les dernières
            modifications seront visibles sur la cartographie nationale dans un
            délai de 24h.
          </>
        }
      >
        <Link
          className={classNames(
            'fr-tag fr-tag--sm',
            'fr-tag--carto-mise-a-jour',
            className,
          )}
          href={lienDuLieuDansLaCartographie({
            structureCartographieNationaleId,
          })}
          target="_blank"
          rel="noreferrer"
        >
          <span className="ri-loader-2-line fr-mr-1v" aria-hidden />
          Infos en cours de mise à jour sur la cartographie
          <span className="fr-sr-only">&nbsp;: {nom}</span>
        </Link>
      </EtatExplique>
    )
  }

  return (
    <EtatExplique
      nom={nom}
      explication={
        <>
          Pour rendre visible ce lieu sur la cartographie nationale, activez la
          visibilité du lieu via le formulaire accessible en cliquant sur le
          bouton <strong>Modifier</strong>
        </>
      }
    >
      <span className="fr-tag fr-tag--sm fr-tag--carto-absent">
        <span
          className="fr-icon-france-line fr-icon--sm fr-mr-1v"
          aria-hidden
        />
        Non répertorié sur la cartographie
      </span>
    </EtatExplique>
  )
}

export default CartographyIndicator
