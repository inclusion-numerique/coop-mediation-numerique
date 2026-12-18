import { telephoneDisplayString } from '@/libraries/telephone'
import { InfoLabelValue } from '@/libraries/ui/components'
import type { BeneficiaireInformations } from '../../domain/beneficiaire-informations'

const telephoneAffiche = (
  telephone: BeneficiaireInformations['telephone'],
): string => (telephone ? telephoneDisplayString(telephone) : '-')

const BeneficiaireCoordonnees = ({
  beneficiaire: { telephone, pasDeTelephone, email },
}: {
  beneficiaire: Pick<
    BeneficiaireInformations,
    'telephone' | 'pasDeTelephone' | 'email'
  >
}) => (
  <div className="fr-border--bottom fr-pt-6v fr-px-6v fr-pb-8v">
    <h3 className="fr-text--xs fr-text--bold fr-text--uppercase fr-mb-4v">
      Coordonnées
    </h3>
    <div className="fr-grid-row fr-grid-row--gutters">
      <div className="fr-col-6">
        <InfoLabelValue
          label="Numéro de téléphone"
          value={
            pasDeTelephone ? 'Pas de téléphone' : telephoneAffiche(telephone)
          }
        />
      </div>
      <div className="fr-col-6">
        <InfoLabelValue label="E-mail" value={email || '-'} />
      </div>
    </div>
  </div>
)

export default BeneficiaireCoordonnees
