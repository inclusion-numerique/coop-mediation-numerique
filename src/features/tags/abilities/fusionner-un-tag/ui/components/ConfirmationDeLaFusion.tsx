import Badge from '@codegouvfr/react-dsfr/Badge'
import Notice from '@codegouvfr/react-dsfr/Notice'
import { pluriel } from '@/libraries/pluriel'
import { LigneDuTag } from '../../../../ui/components/LigneDuTag'
import type { DestinationAffichee } from '../../action/rechercher-des-destinations.key'
import type { TagAFusionner } from '../hooks/use-formulaire-de-fusion'

export const ConfirmationDeLaFusion = ({
  source,
  destination,
}: {
  source: TagAFusionner
  destination: DestinationAffichee
}) => (
  <div className="fr-flex fr-direction-column fr-flex-gap-4v">
    <Notice
      className="fr-notice--info fr-my-4v"
      title={
        <span className="fr-text--regular fr-text-default--grey">
          La fusion des tags est définitive.
        </span>
      }
    />
    <div className="fr-px-4v fr-py-6v fr-border fr-border-radius--8">
      <LigneDuTag
        tag={source.tag}
        accompagnements={source.accompagnements}
        small
      />
    </div>
    <div className="fr-flex fr-flex-gap-2v fr-align-items-center fr-justify-content-center">
      <span
        className="ri-arrow-down-line fr-text-label--blue-france fr-text--center"
        aria-hidden
      />
      <Badge
        as="p"
        severity="info"
        noIcon
        className="fr-text-label--blue-france"
      >
        <span className="ri-service-line" aria-hidden />
        &nbsp;
        <span className="ri-add-line" aria-hidden /> {source.accompagnements}{' '}
        {pluriel(source.accompagnements, 'accompagnement', 'accompagnements')}
      </Badge>
    </div>
    <div className="fr-px-4v fr-py-6v fr-border fr-border-radius--8">
      <LigneDuTag
        tag={destination.tag}
        accompagnements={destination.accompagnements}
        small
      />
    </div>
  </div>
)
