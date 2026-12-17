import { communeColor } from '@/features/activites/ui/labels/couleurs.labels'
import { QuantifiedShareList } from '@/libraries/proportions/composants'
import type { PersonnesParCommunePresentees } from '../presenters/personnes-par-commune.presenter'

export const CommunesDeResidence = ({
  communes,
}: {
  communes: PersonnesParCommunePresentees
}) => (
  <>
    <h3 className="fr-text--md fr-mb-4v">
      Commune de résidence des bénéficiaires
    </h3>
    {communes.length === 0 || communes.every((c) => c.count === 0) ? (
      <p className="fr-text--center fr-background-alt--blue-france fr-p-12v fr-border-radius--8 fr-mb-0">
        Aucune commune de résidence renseignée
      </p>
    ) : (
      <>
        <p className="fr-text--bold fr-text--uppercase fr-text--xs fr-text-mention--grey fr-mb-1w">
          Commune
        </p>
        <QuantifiedShareList
          order="desc"
          limit={{
            showLabel: 'Voir toutes les communes',
            hideLabel: 'Réduire',
            count: 5,
          }}
          quantifiedShares={communes}
          color={communeColor}
        />
      </>
    )}
  </>
)
