import Link from 'next/link'
import {
  hrefDesAccompagnements,
  hrefDuBeneficiaire,
} from '@/features/beneficiaire/ui/presenters/liens.presenter'

const BeneficiairePageNavigationBar = ({
  accompagnementsCount,
  current,
  beneficiaireId,
}: {
  beneficiaireId: string
  accompagnementsCount: number
  current: 'informations' | 'accompagnements'
}) => (
  <div className="fr-flex fr-border--bottom fr-mb-8v fr-mb-md-12v fr-nav-tabs">
    <nav
      role="navigation"
      className="fr-nav"
      aria-label="Fiche du bénéficiaire"
    >
      <ul className="fr-nav__list">
        <li className="fr-nav__item">
          <Link
            className="fr-nav__link fr-link--md"
            href={hrefDuBeneficiaire(beneficiaireId)}
            aria-current={current === 'informations' ? 'page' : undefined}
          >
            Informations
          </Link>
        </li>
        <li className="fr-nav__item">
          <Link
            className="fr-nav__link fr-link--md"
            href={hrefDesAccompagnements(beneficiaireId)}
            aria-current={current === 'accompagnements' ? 'page' : undefined}
          >
            Historique des activités&nbsp;·&nbsp;
            <span className="fr-text--bold">{accompagnementsCount}</span>
          </Link>
        </li>
      </ul>
    </nav>
  </div>
)

export default BeneficiairePageNavigationBar
