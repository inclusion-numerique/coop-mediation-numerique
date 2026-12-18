import { pluriel } from '@/libraries/pluriel'

export const TotalDesParticipants = ({
  suivis,
  anonymes,
}: {
  suivis: number
  anonymes: number
}) => (
  <div className="fr-p-8v fr-flex fr-direction-column fr-direction-md-row fr-flex-gap-2v fr-justify-content-space-between fr-align-items-center">
    <p className="fr-text-mention--grey fr-text--sm fr-mb-0">
      {suivis} {pluriel(suivis, 'Bénéficiaire suivi', 'Bénéficiaires suivis')}
      &nbsp;·&nbsp;{anonymes}{' '}
      {pluriel(anonymes, 'Bénéficiaire anonyme', 'Bénéficiaires anonymes')}
    </p>
    <p className="fr-text--lg fr-text--bold fr-mb-0">
      <span className="fr-icon-group-line fr-mr-1w" />
      Total des participants&nbsp;:{' '}
      <span className="fr-text-title--blue-france">{suivis + anonymes}</span>
    </p>
  </div>
)
