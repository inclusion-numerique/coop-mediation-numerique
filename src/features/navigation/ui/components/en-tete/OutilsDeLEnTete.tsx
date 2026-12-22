import Link from 'next/link'
import type { ReactNode } from 'react'
import { HeaderQuickAccess } from '@/features/navigation/ui/components/en-tete/HeaderQuickAccess'
import { HeaderUserMenu } from '@/features/navigation/ui/components/en-tete/HeaderUserMenu'
import type { UtilisateurDeLaNavigation } from './LiensDuCompte'

const LIEN_DE_L_AIDE =
  'https://docs.numerique.gouv.fr/docs/1cf724be-c40c-4299-906d-df22c181c77b/'

export const OutilsDeLEnTete = ({
  user,
  terminerUsurpation,
}: {
  user?: UtilisateurDeLaNavigation | null | undefined
  terminerUsurpation?: ReactNode
}) => (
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
)
