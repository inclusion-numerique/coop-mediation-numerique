import { communeColor } from '@/features/activites/ui/labels/couleurs.labels'
import { QuantifiedShareList } from '@/libraries/proportions/composants'
import type { PersonnesParCommunePresentees } from '../presenters/personnes-par-commune.presenter'

export const CommunesDeResidenceImprimees = ({
  communes,
  total,
}: {
  communes: PersonnesParCommunePresentees
  total: number
}) => {
  const totalWithCommune = communes.reduce(
    (somme: number, { count }) => somme + count,
    0,
  )

  return (
    <>
      <h3 className="fr-h5 fr-mb-2v fr-mt-6v">
        Commune de résidence des bénéficiaires
      </h3>
      <p className="fr-mb-6v">
        <small>
          Les statistiques prennent en compte les bénéficiaires suivis et
          anonymes dont la commune de résidence a été complétée.
          <br />
          Total des bénéficiaires dont la commune de résidence a été
          complétée&nbsp;: {totalWithCommune}/{total} bénéficiaires suivis ou
          anonymes
        </small>
      </p>
      <QuantifiedShareList
        order="desc"
        quantifiedShares={communes}
        colors={[communeColor]}
      />
    </>
  )
}
