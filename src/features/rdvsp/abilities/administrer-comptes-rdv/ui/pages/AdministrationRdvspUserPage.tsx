import Badge from '@codegouvfr/react-dsfr/Badge'
import {
  dateAsDayAndTimeInTimeZone,
  MILLISECONDES_PAR_SECONDE,
} from '@/libraries/date'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import { numberToString } from '@/libraries/nombre'
import {
  AdministrationBreadcrumbs,
  AdministrationInfoCard,
  AdministrationInlineLabelsValues,
  AdministrationTitle,
  CoopPageContainer,
} from '@/libraries/ui/components'
import type { CompteAdministre } from '../../domain/comptes-administres'
import AdministrationSyncUserDataButton from '../components/AdministrationSyncUserDataButton'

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

export const AdministrationRdvspUserPage = ({
  data: {
    user: { name, rdvAccount, id: userId, webhookStatus },
  },
  timezone = 'Europe/Paris',
}: {
  data: CompteAdministre
  timezone?: string
}) => {
  const { syncLogs } = rdvAccount
  const lastSync = syncLogs.at(0)

  return (
    <CoopPageContainer>
      <SkipLinksPortal />
      <AdministrationBreadcrumbs
        parents={[
          {
            label: 'RDVSP',
            linkProps: { href: `/administration/fonctionnalites/rdvsp` },
          },
        ]}
        currentPage={name ?? 'Utilisateur'}
      />
      <ContenuPrincipal>
        <AdministrationTitle icon="ri-calendar-check-line">
          Rendez-Vous Service Public - {name ?? 'Détails'}
        </AdministrationTitle>
        <AdministrationInfoCard title="Détails de l’intégration">
          <AdministrationInlineLabelsValues
            items={[
              {
                label: 'Identifiant chez RDVSP',
                value: rdvAccount.id,
              },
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
              {
                label: 'Statut des webhooks',
                value: (
                  <div className="fr-flex fr-flex-wrap fr-flex-gap-2v">
                    {webhookStatus.valid.organisations.map((organisation) => (
                      <Badge
                        key={organisation.organisation.id}
                        severity="success"
                      >
                        {organisation.organisation.name} (
                        {organisation.organisation.id}) ok
                      </Badge>
                    ))}
                    {webhookStatus.invalid.organisations.map((organisation) => (
                      <Badge
                        key={organisation.organisation.id}
                        severity="error"
                      >
                        {organisation.organisation.name} (
                        {organisation.organisation.id}) ko
                      </Badge>
                    ))}
                  </div>
                ),
              },
            ]}
          />
        </AdministrationInfoCard>
        <AdministrationInfoCard
          title="Dernière synchronisation"
          actions={<AdministrationSyncUserDataButton user={{ id: userId }} />}
        >
          {lastSync ? (
            <>
              <AdministrationInlineLabelsValues
                items={[
                  {
                    label: 'Début',
                    value: dateAsDayAndTimeInTimeZone(
                      lastSync.started,
                      timezone,
                    ),
                  },
                  {
                    label: 'Durée',
                    value: lastSync.ended
                      ? `${numberToString(
                          Math.round(
                            (lastSync.ended.getTime() -
                              lastSync.started.getTime()) /
                              MILLISECONDES_PAR_SECONDE,
                          ),
                        )}s`
                      : 'En cours, la synchronisation peut prendre jusqu’a 2 minutes...',
                  },
                  { label: 'Erreur', value: lastSync.error || '-' },
                  { label: 'Drift', value: numberToString(lastSync.drift) },
                ]}
              />
              <div className="fr-table" data-fr-js-table="true">
                <div className="fr-table__wrapper">
                  <div className="fr-table__container">
                    <div className="fr-table__content">
                      <table
                        aria-label="Rendez-vous"
                        data-fr-js-table-element="true"
                      >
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
              <p className="fr-text--sm fr-text--bold fr-mb-2v">
                Log de la synchronisation :
              </p>
              <pre className="fr-text--xs fr-mb-0 fr-border-radius--8 fr-background-alt--grey fr-p-4v">
                {lastSync.log}
              </pre>
            </>
          ) : (
            <p className="fr-text--error fr-text--xs fr-mb-0">
              Aucune synchronisation
            </p>
          )}
        </AdministrationInfoCard>
      </ContenuPrincipal>
    </CoopPageContainer>
  )
}
