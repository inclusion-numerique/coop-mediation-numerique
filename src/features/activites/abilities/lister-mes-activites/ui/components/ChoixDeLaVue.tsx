'use client'

import classNames from 'classnames'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { routeConstruite } from '@/libraries/nextjs'

const VUES = [
  {
    vue: 'liste',
    libelle: 'Vue liste',
    segment: '',
    icone: 'fr-icon-list-unordered',
  },
  {
    vue: 'tableau',
    libelle: 'Vue tableau',
    segment: '/tableau',
    icone: 'fr-icon-table-line',
  },
] as const

export const ChoixDeLaVue = ({
  href,
  courante,
}: {
  href: string
  courante: 'liste' | 'tableau'
}) => {
  const recherche = useSearchParams().toString()
  const requete = recherche === '' ? '' : `?${recherche}`

  return (
    <nav role="navigation" aria-label="Type de vue">
      <ul className="fr-raw-list choix-de-vue">
        {VUES.map(({ vue, libelle, segment, icone }) => (
          <li key={vue}>
            <Link
              className={classNames('choix-de-vue__lien', icone)}
              href={routeConstruite(`${href}${segment}${requete}`)}
              aria-current={vue === courante ? 'page' : undefined}
            >
              {libelle}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
