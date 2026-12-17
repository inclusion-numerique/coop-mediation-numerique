import classNames from 'classnames'
import type { Route } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { projectTitle } from '@/configuration/projet'
import HeaderBackLink from '@/features/navigation/ui/components/en-tete/HeaderBackLink'
import { HeaderQuickAccess } from '@/features/navigation/ui/components/en-tete/HeaderQuickAccess'
import { HeaderUserMenu } from '@/features/navigation/ui/components/en-tete/HeaderUserMenu'
import { LiensDuCompte } from '@/features/navigation/ui/components/en-tete/LiensDuCompte'
import { LogoCoop } from '@/libraries/ui/components'
import type { UtilisateurDeLaNavigation } from '../components/en-tete/LiensDuCompte'

const LIEN_DE_L_AIDE =
  'https://docs.numerique.gouv.fr/docs/1cf724be-c40c-4299-906d-df22c181c77b/'

const retourALAccueil = () => `Retour à l’accueil - ${projectTitle()}`

type HeaderVariant = 'public' | 'coop'

const Header = ({
  user,
  accueil,
  terminerUsurpation,
  backLink,
  fullWidth,
  variant,
  navigation,
}: {
  user?: UtilisateurDeLaNavigation | null
  accueil: Route
  terminerUsurpation?: ReactNode
  backLink?: boolean
  fullWidth?: boolean
  navigation?: ReactNode
  variant: HeaderVariant // public header with "République Française" logo and text variant
}) => {
  const isPublic = variant === 'public'
  const isNonPublic = variant !== 'public'
  const isFullWidth = fullWidth || isNonPublic

  return (
    <header role="banner" className="fr-header">
      <div className="fr-header__body">
        <div className={isFullWidth ? 'en-tete__corps' : 'fr-container'}>
          <div className="fr-header__body-row">
            <div
              className={classNames(
                'fr-header__brand',
                !backLink && 'fr-enlarge-link',
              )}
            >
              <div className="fr-header__brand-top">
                {backLink ? (
                  <HeaderBackLink />
                ) : (
                  variant === 'public' &&
                  !backLink && (
                    <div className="fr-header__logo">
                      <Link
                        href={accueil}
                        target="_self"
                        aria-label={`République Française - ${retourALAccueil()}`}
                      >
                        <p className="fr-logo">
                          République
                          <br />
                          Française
                        </p>
                      </Link>
                    </div>
                  )
                )}
                <div className="fr-header__navbar">
                  <button
                    id="header-mobile-menu-button"
                    data-fr-opened="false"
                    aria-controls="modal-menu-mobile"
                    aria-haspopup="dialog"
                    title="Menu"
                    type="button"
                    className="fr-btn--menu fr-btn"
                    data-fr-js-modal-button="true"
                  >
                    Menu
                  </button>
                </div>
              </div>
              {!backLink && (
                <div className="fr-header__service">
                  <Link
                    href={accueil}
                    target="_self"
                    aria-label={retourALAccueil()}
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
                      {projectTitle()}
                    </p>
                  </Link>
                </div>
              )}
            </div>
            <div className="fr-header__tools">
              <div className="fr-header__tools-links">
                <ul className="fr-btns-group">
                  <li>
                    <Link
                      href={LIEN_DE_L_AIDE}
                      className="fr-btn icon-only fr-btn--no-after"
                      target="_blank"
                      rel="noreferrer"
                      title="Aide"
                    >
                      <span className="fr-mr-1w">Aide</span>
                      <span className="fr-icon-question-line fr-icon--sm" />
                    </Link>
                  </li>
                  {user && (
                    <li className="fr-hidden fr-unhidden-sm">
                      <HeaderQuickAccess />
                    </li>
                  )}
                  <li style={{ position: 'relative' }}>
                    {user ? (
                      <HeaderUserMenu
                        user={user}
                        terminerUsurpation={terminerUsurpation}
                      />
                    ) : (
                      <Link
                        href="/connexion"
                        className="fr-btn icon-only fr-btn--no-after"
                      >
                        <span className="fr-mr-1w">Se connecter</span>
                        <span className="fr-icon-account-circle-line fr-icon--sm" />
                      </Link>
                    )}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        id="modal-menu-mobile"
        className="fr-header__menu fr-modal"
        title="Menu"
      >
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
    </header>
  )
}

export default Header
