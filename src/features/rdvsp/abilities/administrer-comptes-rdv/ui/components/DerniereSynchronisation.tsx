import {
  dateAsDayAndTimeInTimeZone,
  MILLISECONDES_PAR_SECONDE,
} from '@/libraries/date'
import { numberToString } from '@/libraries/nombre'
import { AdministrationInlineLabelsValues } from '@/libraries/ui/components'
import type { CompteAdministre } from '../../domain/comptes-administres'
import { TableauDesEcarts } from './TableauDesEcarts'

type SynchronisationAdministree =
  CompteAdministre['user']['rdvAccount']['syncLogs'][number]

const dureeDeLaSynchronisation = ({
  started,
  ended,
}: SynchronisationAdministree): string =>
  ended
    ? `${numberToString(
        Math.round(
          (ended.getTime() - started.getTime()) / MILLISECONDES_PAR_SECONDE,
        ),
      )}s`
    : 'En cours, la synchronisation peut prendre jusqu’a 2 minutes...'

export const DerniereSynchronisation = ({
  lastSync,
  timezone,
}: {
  lastSync: SynchronisationAdministree | undefined
  timezone: string
}) =>
  lastSync ? (
    <>
      <AdministrationInlineLabelsValues
        items={[
          {
            label: 'Début',
            value: dateAsDayAndTimeInTimeZone(lastSync.started, timezone),
          },
          { label: 'Durée', value: dureeDeLaSynchronisation(lastSync) },
          { label: 'Erreur', value: lastSync.error || '-' },
          { label: 'Drift', value: numberToString(lastSync.drift) },
        ]}
      />
      <TableauDesEcarts lastSync={lastSync} />
      <p className="fr-text--sm fr-text--bold fr-mb-2v">
        Log de la synchronisation :
      </p>
      <pre className="fr-text--xs fr-mb-0 fr-border-radius--8 fr-background-alt--grey fr-p-4v">
        {lastSync.log}
      </pre>
    </>
  ) : (
    <p className="fr-text--error fr-text--xs fr-mb-0">Aucune synchronisation</p>
  )
