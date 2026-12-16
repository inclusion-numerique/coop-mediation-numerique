import classNames from 'classnames'
import type { LiensDePagination } from '../definition'
import { LignesParPage } from './LignesParPage'
import { NavigationDePages } from './NavigationDePages'

export const PiedDeListe = ({
  liens,
  pagination,
  className,
}: {
  liens: LiensDePagination
  pagination: { readonly lignes: readonly number[]; readonly parDefaut: number }
  className?: string | undefined
}) => (
  <div className={classNames('pied-de-liste fr-width-full', className)}>
    <div className="pied-de-liste__contenu">
      <LignesParPage
        pagination={{
          lignes: pagination.lignes,
          parDefaut: pagination.parDefaut,
        }}
      />
      <NavigationDePages liens={liens} />
    </div>
  </div>
)
