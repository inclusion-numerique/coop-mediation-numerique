import Link from 'next/link'
import type { ReactNode } from 'react'
import { LiensDuCompte, type UtilisateurDeLaNavigation } from './LiensDuCompte'

const LIEN_DE_L_AIDE =
  'https://docs.numerique.gouv.fr/docs/1cf724be-c40c-4299-906d-df22c181c77b/'

export const MenuMobile = ({
  user,
  terminerUsurpation,
  navigation,
}: {
  user?: UtilisateurDeLaNavigation | null | undefined
  terminerUsurpation?: ReactNode
  navigation?: ReactNode
}) => (
  <div id="modal-menu-mobile" className="fr-header__menu fr-modal" title="Menu">
    <div className="fr-container">
      <button
        aria-controls="modal-menu-mobile"
        className="fr-btn--close fr-btn"
        type="button"
      >
        Fermer
      </button>
      <div className="fr-header__menu-links">
        <ul className="fr-btns-group">
          <li>
            <Link
              href={LIEN_DE_L_AIDE}
              className="fr-btn fr-icon-question-line"
              target="_blank"
              rel="noreferrer"
              title="Aide - nouvel onglet"
            >
              Aide
            </Link>
          </li>
          {!user && (
            <li>
              <Link
                href="/connexion"
                className="fr-btn fr-icon-account-circle-line"
              >
                Se connecter
              </Link>
            </li>
          )}
        </ul>
        {user && (
          <nav
            role="navigation"
            aria-label="Menu utilisateur"
            className="menu-utilisateur__mobile"
          >
            <LiensDuCompte
              user={user}
              terminerUsurpation={terminerUsurpation}
            />
          </nav>
        )}
      </div>
      {navigation}
    </div>
  </div>
)
