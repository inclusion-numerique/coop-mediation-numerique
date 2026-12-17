import classNames from 'classnames'
import Link from 'next/link'
import { routeConstruite } from '@/libraries/nextjs'
import type { LienDeTri } from '../definition'

export const EnTeteTriable = ({
  libelle,
  lien: { href, actif, ordre },
  className,
}: {
  libelle: string
  lien: LienDeTri
  className?: string | undefined
}) => {
  const montant = ordre === 'desc'
  const sens = montant ? 'ascending' : 'descending'
  const intitule = `Trier par ${libelle}, ordre ${ordre === 'asc' ? 'croissant' : 'décroissant'}`
  const fleche = montant ? 'fr-icon-arrow-up-line' : 'fr-icon-arrow-down-line'

  return (
    <th scope="col" className={className} aria-sort={actif ? sens : undefined}>
      <Link
        className={classNames('lien-de-tri', {
          'lien-de-tri--inactif': !actif,
        })}
        title={intitule}
        aria-label={intitule}
        href={routeConstruite(href)}
        scroll={false}
      >
        {libelle}
        <span
          className={classNames(
            'lien-de-tri__fleche',
            actif ? fleche : 'fr-icon-arrow-up-down-line',
            'fr-icon--sm',
          )}
          aria-hidden="true"
        />
      </Link>
    </th>
  )
}
