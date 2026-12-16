import { AccompagnementPieChart } from '@/features/activites/ui/components/AccompagnementPieChart'
import { dureesAccompagnementColors } from '@/features/activites/ui/labels/couleurs.labels'
import { QuantifiedShareLegend } from '@/libraries/proportions/composants'
import type { RepartitionPresentee } from '../presenters/repartition.presenter'

export const DureesDesAccompagnements = ({
  durees,
}: {
  durees: RepartitionPresentee['durees']
}) => (
  <div className="fr-flex-grow-1 fr-flex-basis-full fr-flex-basis-lg-0">
    <h3 className="fr-text--md fr-mb-4v">Durée des accompagnements</h3>
    <div className="fr-flex fr-direction-column fr-direction-sm-row fr-align-items-center fr-flex-gap-6v">
      <AccompagnementPieChart
        className="fr-flex-shrink-0"
        size={80}
        width={18}
        data={durees}
        colors={dureesAccompagnementColors}
      />
      <QuantifiedShareLegend
        quantifiedShares={durees}
        colors={dureesAccompagnementColors}
      />
    </div>
  </div>
)
