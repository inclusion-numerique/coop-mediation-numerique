import Button from '@codegouvfr/react-dsfr/Button'
import { BeneficiairesMoreOptionsButton } from './BeneficiairesMoreOptionsButton'
import { BeneficiairesSearch } from './BeneficiairesSearch'

export const BeneficiairesListHeader = ({ baseHref }: { baseHref: string }) => (
  <>
    <div className="fr-flex fr-direction-column fr-direction-md-row fr-mt-5v fr-mb-4v fr-flex-gap-4v">
      <BeneficiairesSearch />
      <div className="fr-flex fr-flex-gap-4v fr-ml-md-4v">
        <Button
          iconId="fr-icon-user-add-line"
          linkProps={{ href: `${baseHref}/nouveau` }}
        >
          Créer un bénéficiaire
        </Button>
        <BeneficiairesMoreOptionsButton />
      </div>
    </div>
    <hr className="fr-separator-4v" />
  </>
)
