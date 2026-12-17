import Button from '@codegouvfr/react-dsfr/Button'
import Link from 'next/link'
import { ContenuPrincipal } from '@/libraries/liens-d-evitement/composants'
import { LogoCoop } from '@/libraries/ui/components'
import { CloseButton } from '../components/CloseButton'

export const BienvenuePage = ({ pageSuivante }: { pageSuivante: string }) => (
  <div className="fr-layout fr-background-alt--blue-france">
    <ContenuPrincipal className="fr-layout__inner">
      <div className=" fr-container--narrow fr-m-auto">
        <div className="fr-background-default--grey fr-p-3w fr-p-md-6w fr-border-radius--16 fr-mx-md-3w fr-text--center ">
          <LogoCoop className="fr-mb-6w" />
          <div className="fr-mb-6w">
            <h1 className="fr-h3 fr-mb-1w fr-text-title--blue-france">
              Bienvenue sur la Coop de la médiation numérique !
            </h1>
            <p className="fr-text--xl">
              Découvrez un aperçu des fonctionnalités principales de la
              plateforme.
            </p>
          </div>
          <Button
            className="fr-btn--responsive fr-mb-4w"
            size="large"
            iconId="fr-icon-arrow-right-line"
            iconPosition="right"
            linkProps={{ href: pageSuivante }}
          >
            Découvrir les fonctionnalités
          </Button>
          <Link className="fr-link" href="/coop">
            Voir plus tard
          </Link>
        </div>
      </div>
      <CloseButton closeHref="/coop" />
    </ContenuPrincipal>
  </div>
)
