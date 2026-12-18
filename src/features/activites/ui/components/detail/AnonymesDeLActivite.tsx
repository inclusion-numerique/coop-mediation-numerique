import type { DetailDActivite } from '../../presenters/detail-de-l-activite.presenter'
import { Element } from './Element'

export const AnonymesDeLActivite = ({
  participants,
}: {
  participants: NonNullable<DetailDActivite['participants']>
}) =>
  participants.anonymes.length > 0 ? (
    <>
      {participants.titreDesAnonymes !== null && (
        <p className="fr-text--sm fr-mt-4v fr-text--bold fr-mb-1v">
          {participants.titreDesAnonymes}
        </p>
      )}
      <ul className="fr-my-0">
        {participants.anonymes.map((info) => (
          <Element className="fr-mb-0" key={info}>
            {info}
          </Element>
        ))}
      </ul>
    </>
  ) : null
