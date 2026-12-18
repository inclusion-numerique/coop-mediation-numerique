import classNames from 'classnames'
import Link from 'next/link'
import { lienDuLieuDansLaCartographie } from '@/features/lieux-activite/ui/presenters/liens-de-la-cartographie.presenter'

export const LienVersLaCartographie = ({
  nom,
  structureCartographieNationaleId,
  className,
}: {
  nom: string
  structureCartographieNationaleId: string
  className?: string | undefined
}) => (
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
    <span className="fr-icon-france-fill fr-icon--sm fr-mr-1v" aria-hidden />
    Voir sur la cartographie
    <span className="fr-sr-only">&nbsp;: {nom}</span>
  </Link>
)
