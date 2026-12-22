import { dateAsDayAndTimeInTimeZone } from '@/libraries/date'
import { numberToString } from '@/libraries/nombre'
import { AdministrationInlineLabelsValues } from '@/libraries/ui/components'
import type { CompteAdministre } from '../../domain/comptes-administres'
import { StatutDesWebhooks } from './StatutDesWebhooks'

type CompteRdv = CompteAdministre['user']['rdvAccount']

const elementsDuCompte = (rdvAccount: CompteRdv, timezone: string) => [
  { label: 'Identifiant chez RDVSP', value: rdvAccount.id },
  {
    label: `${numberToString(rdvAccount.organisations.length)} organisations`,
    value: rdvAccount.organisations
      .map(
        (organisation) =>
          `${organisation.organisation.name} (${organisation.organisation.id})`,
      )
      .join(', '),
  },
  {
    label: 'Nombre de RDVs',
    value: numberToString(rdvAccount._count.rdvs),
  },
  {
    label: 'Création de l’intégration',
    value: dateAsDayAndTimeInTimeZone(rdvAccount.created, timezone),
  },
  {
    label: 'Date limite de synchronisation',
    value: rdvAccount.syncFrom
      ? dateAsDayAndTimeInTimeZone(rdvAccount.syncFrom, timezone)
      : 'Aucune',
  },
]

const elementsDeLaConnexion = (rdvAccount: CompteRdv) => [
  {
    label: 'Statut de la connexion',
    value:
      rdvAccount.accessToken && rdvAccount.refreshToken
        ? 'Connecté'
        : 'Déconnecté',
  },
  { label: 'Erreur de connexion', value: rdvAccount.error || '-' },
  {
    label: 'Affichage des RDVs dans "mes activités"',
    value: rdvAccount.includeRdvsInActivitesList ? 'Oui' : 'Non',
  },
]

export const DetailsDeLIntegration = ({
  rdvAccount,
  webhookStatus,
  timezone,
}: {
  rdvAccount: CompteRdv
  webhookStatus: CompteAdministre['user']['webhookStatus']
  timezone: string
}) => (
  <AdministrationInlineLabelsValues
    items={[
      ...elementsDuCompte(rdvAccount, timezone),
      ...elementsDeLaConnexion(rdvAccount),
      {
        label: 'Statut des webhooks',
        value: <StatutDesWebhooks webhookStatus={webhookStatus} />,
      },
    ]}
  />
)
