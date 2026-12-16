import { ThematiquesDesAccompagnements } from '../components/ThematiquesDesAccompagnements'
import type { RepartitionPresentee } from '../presenters/repartition.presenter'

export const BlocDesThematiques = async ({
  repartition,
}: {
  repartition: RepartitionPresentee | Promise<RepartitionPresentee>
}) => (
  <ThematiquesDesAccompagnements
    thematiques={(await repartition).thematiques}
  />
)
