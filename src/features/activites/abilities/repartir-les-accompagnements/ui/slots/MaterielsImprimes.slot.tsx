import { StatistiqueMateriel } from '../components/StatistiqueMateriel'
import type { RepartitionPresentee } from '../presenters/repartition.presenter'

export const MaterielsImprimes = ({
  materiels,
}: {
  materiels: RepartitionPresentee['materiels']
}) => (
  <>
    <h3 className="fr-h5 fr-mb-2v fr-mt-6v">
      Matériel utilisé lors des accompagnements
    </h3>
    <p className="fr-mb-6v">
      <small>
        Matériel utilisé lors d’un accompagnement de médiation numérique. À
        noter&nbsp;: Plusieurs matériels ont pu être utilisés lors d’un même
        accompagnement.
      </small>
    </p>
    <div className="fr-grid-row fr-grid-row--gutters fr-grid-row--center">
      {materiels.map(({ value, label, count, proportion }) => (
        <StatistiqueMateriel
          key={value}
          className="fr-col-4"
          value={value}
          label={label}
          count={count}
          proportion={proportion}
        />
      ))}
    </div>
  </>
)
