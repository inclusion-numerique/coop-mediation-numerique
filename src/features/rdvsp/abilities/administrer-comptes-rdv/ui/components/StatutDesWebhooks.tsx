import Badge from '@codegouvfr/react-dsfr/Badge'
import type { CompteAdministre } from '../../domain/comptes-administres'

export const StatutDesWebhooks = ({
  webhookStatus,
}: {
  webhookStatus: CompteAdministre['user']['webhookStatus']
}) => (
  <div className="fr-flex fr-flex-wrap fr-flex-gap-2v">
    {webhookStatus.valid.organisations.map((organisation) => (
      <Badge key={organisation.organisation.id} severity="success">
        {organisation.organisation.name} ({organisation.organisation.id}) ok
      </Badge>
    ))}
    {webhookStatus.invalid.organisations.map((organisation) => (
      <Badge key={organisation.organisation.id} severity="error">
        {organisation.organisation.name} ({organisation.organisation.id}) ko
      </Badge>
    ))}
  </div>
)
