import Button from '@codegouvfr/react-dsfr/Button'
import Tag from '@codegouvfr/react-dsfr/Tag'
import { dateAsDay, dateAsDayAndTimeInTimeZone } from '@/libraries/date'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import type { StatutIntegration } from '../../domain/compte/sante-compte'
import RdvServicePublicStatusTag from './RdvServicePublicStatusTag'

export const EtatDeLIntegration = ({
  created,
  status,
  lastSynced,
  timezone,
  error,
  isLoading,
  onSync,
}: {
  created: string
  status: StatutIntegration
  lastSynced: Date | null
  timezone: string
  error: string | null
  isLoading: boolean
  onSync: () => void
}) => (
  <>
    <p>Gérer la connexion avec votre intégration</p>
    <hr className="fr-separator-8v" />
    <div className="fr-flex fr-justify-content-space-between fr-align-items-center fr-flex-gap-4v">
      <p className="fr-mb-0 fr-text-mention--grey">Date de la connexion</p>
      <p className="fr-text--sm fr-mb-0">{dateAsDay(new Date(created))}</p>
    </div>
    <div className="fr-flex fr-justify-content-space-between fr-align-items-center fr-flex-gap-4v fr-mt-8v">
      <p className="fr-mb-0 fr-text-mention--grey">Statut de la connexion</p>
      <RdvServicePublicStatusTag status={status} />
    </div>
    <div className="fr-flex fr-justify-content-space-between fr-align-items-center fr-flex-gap-4v fr-mt-8v">
      <p className="fr-mb-0 fr-text-mention--grey">Dernière synchronisation</p>
      <Tag>
        {lastSynced
          ? dateAsDayAndTimeInTimeZone(lastSynced, timezone)
          : 'Aucune synchronisation'}
      </Tag>
    </div>
    {error && (
      <div className="fr-flex fr-justify-content-space-between fr-align-items-center fr-flex-gap-4v fr-mt-8v">
        <p className="fr-mb-0 fr-text-mention--grey">Erreur</p>
        <p className="fr-text--sm fr-mb-0">{error}</p>
      </div>
    )}
    <div className="fr-btns-group fr-btns-group--icon-left fr-mt-8v fr-mb-8v">
      <Button
        type="button"
        priority="primary"
        iconId="fr-icon-refresh-line"
        onClick={onSync}
        {...buttonLoadingClassname(isLoading)}
      >
        Synchroniser les infos avec RDV Service Public
      </Button>
      {isLoading && (
        <p className="fr-text--sm fr-mb-0">
          La synchronisation peut prendre jusqu'à 2 minutes, merci de
          patienter...
        </p>
      )}
    </div>
    <hr className="fr-separator-1px" />
  </>
)
