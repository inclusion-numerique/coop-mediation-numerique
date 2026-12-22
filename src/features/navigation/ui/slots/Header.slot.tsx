import classNames from 'classnames'
import type { Route } from 'next'
import type { ReactNode } from 'react'
import { projectTitle } from '@/configuration/projet'
import HeaderBackLink from '@/features/navigation/ui/components/en-tete/HeaderBackLink'
import { LogoRepubliqueFrancaise } from '@/features/navigation/ui/components/en-tete/LogoRepubliqueFrancaise'
import { MenuMobile } from '@/features/navigation/ui/components/en-tete/MenuMobile'
import { OutilsDeLEnTete } from '@/features/navigation/ui/components/en-tete/OutilsDeLEnTete'
import { TitreDuService } from '@/features/navigation/ui/components/en-tete/TitreDuService'
import type { UtilisateurDeLaNavigation } from '../components/en-tete/LiensDuCompte'

const BOUTON_DU_MENU_MOBILE = (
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
)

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
                    <LogoRepubliqueFrancaise
                      accueil={accueil}
                      titre={projectTitle()}
                    />
                  )
                )}
                {BOUTON_DU_MENU_MOBILE}
              </div>
              {!backLink && (
                <TitreDuService
                  accueil={accueil}
                  isPublic={isPublic}
                  titre={projectTitle()}
                />
              )}
            </div>
            <OutilsDeLEnTete
              user={user}
              terminerUsurpation={terminerUsurpation}
            />
          </div>
        </div>
      </div>
      <MenuMobile
        user={user}
        terminerUsurpation={terminerUsurpation}
        navigation={navigation}
      />
    </header>
  )
}

export default Header
