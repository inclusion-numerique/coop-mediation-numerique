import { DemarchesDesAccompagnements } from '../components/DemarchesDesAccompagnements'
import type { RepartitionPresentee } from '../presenters/repartition.presenter'

export const BlocDesDemarches = async ({
  repartition,
}: {
  repartition: RepartitionPresentee | Promise<RepartitionPresentee>
}) => (
  <DemarchesDesAccompagnements
    thematiquesDemarches={(await repartition).thematiquesDemarches}
  />
)
