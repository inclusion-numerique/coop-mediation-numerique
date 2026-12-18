import type { DetailDeCoordination } from '../presenters/liste-des-coordinations.presenter'
import { Separees } from './Separees'

export const ResumeDeLaCoordination = ({
  detail,
}: {
  detail: DetailDeCoordination
}) => (
  <div className="fr-flex fr-direction-column fr-flex-gap-1v">
    <p className="fr-width-full fr-text--lg fr-text--bold fr-mb-0">
      {detail.titre}
    </p>
    <p className="fr-text--sm fr-m-0 fr-text-mention--grey">
      <span className="fr-text--capitalize">
        <span className="ri-calendar-event-line" aria-hidden />
        &ensp;{detail.jour}
      </span>
      {detail.duree !== null && (
        <>
          &ensp;·&ensp;
          <span className="ri-time-line" aria-hidden />
          &ensp;Durée&nbsp;:&nbsp;{detail.duree}
        </>
      )}
      <Separees
        elements={detail.infos}
        prefixe={
          <>
            &ensp;·&ensp;
            <span className="ri-team-line" aria-hidden />
            &ensp;
          </>
        }
      />
    </p>
    <p className="fr-m-0 fr-text-mention--grey fr-text--sm">
      {detail.objets.join(' · ')}
    </p>
  </div>
)
