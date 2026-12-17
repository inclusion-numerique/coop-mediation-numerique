import {
  BoutonDInformation,
  InformationDepliable,
  TexteDInformation,
} from '@/libraries/ui/components'
import type { RepartitionPresentee } from '../presenters/repartition.presenter'
import { StatistiqueMateriel } from './StatistiqueMateriel'

export const MaterielsUtilises = ({
  materiels,
}: {
  materiels: RepartitionPresentee['materiels']
}) => (
  <>
    <InformationDepliable>
      <div className="fr-col fr-flex fr-align-items-center fr-mb-1w">
        <h3 className="fr-text--md fr-mb-0">
          Matériel utilisé lors des accompagnements
        </h3>
        <BoutonDInformation libelle="Plus d’information à propos du matériel utilisé" />
      </div>
      <TexteDInformation>
        <p className="fr-text--sm fr-mb-0">
          Matériel utilisé lors d’un accompagnement de médiation numérique. À
          noter&nbsp;: Plusieurs matériels ont pu être utilisés lors d’un même
          accompagnement.
        </p>
      </TexteDInformation>
    </InformationDepliable>
    <div className="fr-flex fr-flex-wrap fr-justify-content-space-between fr-flex-gap-6v fr-px-4v fr-mt-6v">
      {materiels.map(({ value, label, count, proportion }) => (
        <StatistiqueMateriel
          key={value}
          value={value}
          label={label}
          count={count}
          proportion={proportion}
        />
      ))}
    </div>
  </>
)
