import { AccompagnementPieChart } from '@/features/activites/ui/components/AccompagnementPieChart'
import { canauxAccompagnementColors } from '@/features/activites/ui/labels/couleurs.labels'
import { QuantifiedShareLegend } from '@/libraries/proportions/composants'
import type { RepartitionPresentee } from '../presenters/repartition.presenter'

export const CanauxDesAccompagnements = ({
  typeLieu,
}: {
  typeLieu: RepartitionPresentee['typeLieu']
}) => (
  <div className="fr-flex-grow-1 fr-flex-basis-full fr-flex-basis-lg-0">
    <h3 className="fr-text--md fr-mb-4v">Canaux des accompagnements</h3>
    <div className="fr-flex fr-direction-column fr-direction-sm-row fr-align-items-center fr-flex-gap-6v">
      <AccompagnementPieChart
        className="fr-flex-shrink-0"
        size={80}
        width={18}
        data={typeLieu}
        colors={canauxAccompagnementColors}
      />
      <QuantifiedShareLegend
        quantifiedShares={typeLieu}
        colors={canauxAccompagnementColors}
      />
    </div>
  </div>
)
