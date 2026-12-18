import Accordion from '@codegouvfr/react-dsfr/Accordion'
import type { DetailDActivite } from '../../presenters/detail-de-l-activite.presenter'
import { AnonymesDeLActivite } from './AnonymesDeLActivite'
import { SuivisDeLActivite } from './SuivisDeLActivite'

export const ParticipantsDeLActivite = ({
  detail,
  retour,
}: {
  detail: DetailDActivite
  retour: string
}) => {
  const { participants } = detail
  if (participants === null) {
    return null
  }
  return (
    <>
      <hr className="fr-separator-6v" />
      <Accordion
        className="accordeon-des-participants"
        label={
          <div className="fr-flex fr-direction-column">
            <p className="fr-text-mention--grey fr-text--xs fr-mb-2v fr-text--bold fr-text--uppercase">
              <span className="fr-icon-user-heart-line fr-icon--sm fr-mr-1w" />
              Infos participants
            </p>
            <p className="fr-text--sm fr-text--medium fr-mb-0 fr-text-default--grey">
              {participants.titre}
            </p>
          </div>
        }
      >
        <SuivisDeLActivite participants={participants} retour={retour} />
        <AnonymesDeLActivite participants={participants} />
      </Accordion>
    </>
  )
}
