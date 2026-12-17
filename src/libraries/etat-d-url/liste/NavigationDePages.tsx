import classNames from 'classnames'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { routeConstruite } from '@/libraries/nextjs'
import { type LiensDePagination, pagesSelonLaPlace } from '../definition'

const SELON_LA_PLACE = {
  toujours: undefined,
  etroite: 'pied-de-liste__si-etroit',
  large: 'pied-de-liste__si-large',
} as const

const VersUnePage = ({
  href,
  className,
  raccourci = false,
  children,
}: {
  href: string | null
  className: string
  raccourci?: boolean
  children: ReactNode
}) => (
  <li className={raccourci ? 'pied-de-liste__raccourci' : undefined}>
    {href === null ? (
      <span
        className={classNames(className, 'fr-text-disabled-grey')}
        aria-disabled="true"
      >
        {children}
      </span>
    ) : (
      <Link className={className} href={routeConstruite(href)} prefetch={false}>
        {children}
      </Link>
    )}
  </li>
)

export const NavigationDePages = ({
  liens: { pages, premiere, precedente, suivante, derniere },
}: {
  liens: LiensDePagination
}) => (
  <nav role="navigation" aria-label="Pagination" className="fr-pagination">
    <ol className="fr-pagination__list">
      <VersUnePage
        href={premiere}
        raccourci
        className="fr-pagination__link fr-pagination__link--first"
      >
        Première page
      </VersUnePage>
      <VersUnePage
        href={precedente}
        className="fr-pagination__link fr-pagination__link--prev"
      >
        Précédent
      </VersUnePage>
      {pagesSelonLaPlace(pages).map(({ cle, page, quand }) => (
        <li key={cle} className={SELON_LA_PLACE[quand]}>
          {'ellipse' in page ? (
            <span className="fr-pagination__link">…</span>
          ) : (
            <Link
              className="fr-pagination__link"
              aria-current={page.courante ? 'page' : undefined}
              title={`Page ${page.numero}`}
              href={routeConstruite(page.href)}
              prefetch={false}
            >
              {page.numero}
            </Link>
          )}
        </li>
      ))}
      <VersUnePage
        href={suivante}
        className="fr-pagination__link fr-pagination__link--next"
      >
        Suivant
      </VersUnePage>
      <VersUnePage
        href={derniere}
        raccourci
        className="fr-pagination__link fr-pagination__link--last"
      >
        Dernière page
      </VersUnePage>
    </ol>
  </nav>
)
