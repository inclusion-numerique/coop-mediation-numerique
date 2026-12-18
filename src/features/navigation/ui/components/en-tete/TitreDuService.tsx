import classNames from 'classnames'
import type { Route } from 'next'
import Link from 'next/link'
import { LogoCoop } from '@/libraries/ui/components'

export const TitreDuService = ({
  accueil,
  isPublic,
  titre,
}: {
  accueil: Route
  isPublic: boolean
  titre: string
}) => {
  const isNonPublic = !isPublic
  return (
    <div className="fr-header__service">
      <Link
        href={accueil}
        target="_self"
        aria-label={`Retour à l’accueil - ${titre}`}
      >
        <p
          className={classNames(
            'fr-header__service-title fr-flex fr-align-items-center',
            'en-tete__titre',
            isPublic && 'en-tete__titre--public',
            isNonPublic && 'en-tete__titre--non-public',
          )}
        >
          <LogoCoop
            className={classNames(
              'en-tete__logo',
              'fr-mr-4v',
              isNonPublic && 'en-tete__logo--non-public',
            )}
          />
          {titre}
        </p>
      </Link>
    </div>
  )
}
