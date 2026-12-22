import type { Route } from 'next'
import Link from 'next/link'

export const LogoRepubliqueFrancaise = ({
  accueil,
  titre,
}: {
  accueil: Route
  titre: string
}) => (
  <div className="fr-header__logo">
    <Link
      href={accueil}
      target="_self"
      aria-label={`République Française - Retour à l’accueil - ${titre}`}
    >
      <p className="fr-logo">
        République
        <br />
        Française
      </p>
    </Link>
  </div>
)
