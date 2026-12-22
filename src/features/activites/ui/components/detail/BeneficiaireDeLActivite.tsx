import Link from 'next/link'
import { hrefDuBeneficiaire } from '@/features/activites/ui/presenters/liens.presenter'
import type { DetailDActivite } from '../../presenters/detail-de-l-activite.presenter'
import { Element } from './Element'

export const BeneficiaireDeLActivite = ({
  detail,
  retour,
}: {
  detail: DetailDActivite
  retour: string
}) => {
  const { beneficiaire } = detail
  if (beneficiaire === null) {
    return null
  }
  if (beneficiaire._tag === 'Suivi') {
    return (
      <>
        <hr className="fr-separator-6v" />
        <div className="fr-flex fr-align-items-center">
          <span className="fr-icon-user-heart-line fr-icon--sm fr-mr-3v fr-text-mention--grey" />
          <Link
            href={hrefDuBeneficiaire(beneficiaire.id, retour)}
            className="fr-link fr-text--sm fr-mb-0 fr-text--medium fr-link--underline-on-hover"
          >
            {beneficiaire.nom}&nbsp;·&nbsp;{beneficiaire.activites}
          </Link>
        </div>
      </>
    )
  }
  return (
    <>
      <hr className="fr-separator-6v" />
      <div className="fr-flex fr-justify-content-space-between fr-flex-gap-4v fr-text-mention--grey">
        <p className="fr-text-mention--grey fr-text--xs fr-mb-4v fr-text--bold fr-text--uppercase">
          <span className="fr-icon-user-heart-line fr-icon--sm fr-mr-1w" />
          Infos bénéficiaire anonyme
        </p>
      </div>
      <ul className="fr-my-0">
        {beneficiaire.infos.map((info) => (
          <Element key={info}>{info}</Element>
        ))}
      </ul>
    </>
  )
}
