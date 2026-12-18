import type { DetailDActivite } from '../../presenters/detail-de-l-activite.presenter'

export const ResumeDeLActivite = ({ detail }: { detail: DetailDActivite }) => (
  <>
    <hr className="fr-separator fr-separator-6v" />
    <p className="fr-width-full fr-text--lg fr-text--medium fr-mb-0">
      {detail.titre}
    </p>
    <p className="fr-mt-2v fr-text--sm fr-text--medium fr-mb-0 fr-text-mention--grey">
      <span className="fr-icon-calendar-event-line fr-icon--sm fr-mr-1-5v" />
      {detail.jour}
      &nbsp;·&nbsp;
      <span className="fr-icon-time-line fr-icon--sm fr-mr-1-5v" />
      Durée&nbsp;:&nbsp;{detail.duree}
    </p>
    <p className="fr-mt-2v fr-text--sm fr-text--medium fr-mb-0 fr-text-mention--grey">
      <span className="fr-icon-map-pin-2-line fr-icon--sm" /> {detail.lieu}
    </p>
  </>
)
