import { numberToString } from '@/libraries/nombre'
import type { CompteAdministre } from '../../domain/comptes-administres'

type SynchronisationAdministree =
  CompteAdministre['user']['rdvAccount']['syncLogs'][number]

const renderDriftCell = ({ value }: { value: number }) =>
  value > 0 ? (
    <span className="fr-text--bold">{numberToString(value)}</span>
  ) : (
    numberToString(value)
  )

const renderDriftRow = ({
  label,
  count,
  drift,
  noop,
  created,
  updated,
  deleted,
  ignored,
}: {
  label: string
  count: number
  drift: number
  noop: number
  created: number
  updated: number
  deleted: number
  ignored: number | null
}) => {
  return (
    <tr>
      <td>{label}</td>
      <td className="fr-text--right">{count}</td>
      <td className="fr-text--right">{renderDriftCell({ value: drift })}</td>
      <td className="fr-text--right">{noop}</td>
      <td className="fr-text--right">{created}</td>
      <td className="fr-text--right">{updated}</td>
      <td className="fr-text--right">{deleted}</td>
      <td className="fr-text--right">{ignored ?? '-'}</td>
    </tr>
  )
}

export const TableauDesEcarts = ({
  lastSync,
}: {
  lastSync: SynchronisationAdministree
}) => (
  <div className="fr-table" data-fr-js-table="true">
    <div className="fr-table__wrapper">
      <div className="fr-table__container">
        <div className="fr-table__content">
          <table aria-label="Rendez-vous" data-fr-js-table-element="true">
            <thead>
              <tr>
                <th scope="col">Modèle</th>
                <th scope="col" className="fr-text--right">
                  Total RDV Api
                </th>
                <th scope="col" className="fr-text--right">
                  Drift
                </th>
                <th scope="col" className="fr-text--right">
                  Noop
                </th>
                <th scope="col" className="fr-text--right">
                  Créé
                </th>
                <th scope="col" className="fr-text--right">
                  Mis à jour
                </th>
                <th scope="col" className="fr-text--right">
                  Supprimé
                </th>
                <th scope="col" className="fr-text--right">
                  Ignoré
                </th>
              </tr>
            </thead>
            <tbody>
              {renderDriftRow({
                label: 'Webhooks',
                count: lastSync.webhooksCount,
                drift: lastSync.webhooksDrift,
                noop: lastSync.webhooksNoop,
                created: lastSync.webhooksCreated,
                updated: lastSync.webhooksUpdated,
                deleted: lastSync.webhooksDeleted,
                ignored: null,
              })}
              {renderDriftRow({
                label: 'RDVs',
                count: lastSync.rdvsCount,
                drift: lastSync.rdvsDrift,
                noop: lastSync.rdvsNoop,
                created: lastSync.rdvsCreated,
                updated: lastSync.rdvsUpdated,
                deleted: lastSync.rdvsDeleted,
                ignored: lastSync.rdvsIgnored,
              })}
              {renderDriftRow({
                label: 'Organisations',
                count: lastSync.organisationsCount,
                drift: lastSync.organisationsDrift,
                noop: lastSync.organisationsNoop,
                created: lastSync.organisationsCreated,
                updated: lastSync.organisationsUpdated,
                deleted: lastSync.organisationsDeleted,
                ignored: null,
              })}
              {renderDriftRow({
                label: 'Utilisateurs',
                count: lastSync.usersCount,
                drift: lastSync.usersDrift,
                noop: lastSync.usersNoop,
                created: lastSync.usersCreated,
                updated: lastSync.usersUpdated,
                deleted: lastSync.usersDeleted,
                ignored: lastSync.usersIgnored,
              })}
              {renderDriftRow({
                label: 'Motifs',
                count: lastSync.motifsCount,
                drift: lastSync.motifsDrift,
                noop: lastSync.motifsNoop,
                created: lastSync.motifsCreated,
                updated: lastSync.motifsUpdated,
                deleted: lastSync.motifsDeleted,
                ignored: lastSync.motifsIgnored,
              })}
              {renderDriftRow({
                label: 'Lieux',
                count: lastSync.lieuxCount,
                drift: lastSync.lieuxDrift,
                noop: lastSync.lieuxNoop,
                created: lastSync.lieuxCreated,
                updated: lastSync.lieuxUpdated,
                deleted: lastSync.lieuxDeleted,
                ignored: lastSync.lieuxIgnored,
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
)
