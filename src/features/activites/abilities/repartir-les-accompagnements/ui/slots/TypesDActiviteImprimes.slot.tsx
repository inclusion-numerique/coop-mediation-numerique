import { numberToPercentage, numberToString } from '@/libraries/nombre'
import { pluriel } from '@/libraries/pluriel'
import { typeActivitePluralLabels } from '../../../../ui/labels/libelles/type-activite.labels'
import type { RepartitionPresentee } from '../presenters/repartition.presenter'

export const TypesDActiviteImprimes = ({
  typeActivites,
  ateliers,
}: {
  typeActivites: RepartitionPresentee['typeActivites']
  ateliers: number
}) => (
  <ul>
    {typeActivites.map(({ count, proportion, value }) => (
      <li key={value}>
        <b>{numberToString(count)}</b> {typeActivitePluralLabels[value]}
        {value === 'Collectif' &&
          `, sur ${numberToString(ateliers)} ${pluriel(ateliers, 'atelier', 'ateliers')}`}{' '}
        ({numberToPercentage(proportion)} des activités)
      </li>
    ))}
  </ul>
)
