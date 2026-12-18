'use client'

import classNames from 'classnames'
import {
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
  useRef,
} from 'react'
import { useOnClickOutside } from 'usehooks-ts'
import { nomAffiche } from '@/libraries/nom-affiche'
import { LiensDuCompte, type UtilisateurDeLaNavigation } from './LiensDuCompte'

export const HeaderUserMenu = ({
  user,
  terminerUsurpation,
}: {
  user: UtilisateurDeLaNavigation
  terminerUsurpation: ReactNode
}) => {
  // The click outside default behavior from dsfr js do not work in this case 🤷‍
  // So we have to use client component and hooks to handle the click outside
  const buttonRef = useRef<HTMLButtonElement>(null)
  const collapseRef = useRef<HTMLElement>(null)
  const displayName = nomAffiche({
    prenom: user.firstName,
    nom: user.lastName,
    nomComplet: user.name,
    courriel: user.email,
  })
  const fermerAuChoixDUnLien = (event: ReactMouseEvent<HTMLElement>) => {
    // Close the dropdown if a link has been clicked
    if (event.target instanceof HTMLAnchorElement) {
      buttonRef.current?.click()
    }
  }
  useOnClickOutside(collapseRef as RefObject<HTMLElement>, (event) => {
    // Let the event propagate if clicked on the control button
    if (event.target === buttonRef?.current) {
      return
    }

    // Close the dropdown if open on outside click
    if (buttonRef.current?.getAttribute('aria-expanded') !== 'true') {
      return
    }

    buttonRef.current.click()
  })

  return (
    <>
      <button
        className="fr-nav__btn fr-btn fr-hidden fr-unhidden-lg"
        style={{ fontWeight: 500 }}
        type="button"
        aria-expanded="false"
        aria-controls="header-user-menu"
        ref={buttonRef}
      >
        {displayName}
      </button>
      <nav
        role="navigation"
        aria-label="Menu utilisateur"
        className={classNames(
          'fr-collapse',
          'fr-menu',
          'menu-utilisateur__deroulant',
        )}
        id="header-user-menu"
        ref={collapseRef}
        onClickCapture={fermerAuChoixDUnLien}
      >
        <LiensDuCompte user={user} terminerUsurpation={terminerUsurpation} />
      </nav>
    </>
  )
}
