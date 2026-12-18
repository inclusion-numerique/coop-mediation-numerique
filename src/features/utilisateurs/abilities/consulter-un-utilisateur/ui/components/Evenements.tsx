import { dateAsDayAndTime } from '@/libraries/date'
import { AdministrationInlineLabelsValues } from '@/libraries/ui/components'
import type { Evenement } from '../../domain'

export const Evenements = ({
  evenements,
  prefixe,
  vide,
}: {
  evenements: readonly Evenement[]
  prefixe: string
  vide: string
}) =>
  evenements.length === 0 ? (
    <p className="fr-mb-0">{vide}</p>
  ) : (
    <AdministrationInlineLabelsValues
      items={evenements.map(({ libelle, le }) => ({
        label: libelle,
        value: `${prefixe} ${dateAsDayAndTime(le)}`,
      }))}
    />
  )
