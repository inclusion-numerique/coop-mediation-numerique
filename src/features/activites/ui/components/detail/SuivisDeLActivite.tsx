import Link from 'next/link'
import { hrefDuBeneficiaire } from '@/features/activites/ui/presenters/liens.presenter'
import type { DetailDActivite } from '../../presenters/detail-de-l-activite.presenter'
import { Element } from './Element'

export const SuivisDeLActivite = ({
  participants,
  retour,
}: {
  participants: NonNullable<DetailDActivite['participants']>
  retour: string
}) =>
  participants.suivis.length > 0 ? (
    <>
      {participants.titreDesSuivis !== null && (
        <p className="fr-text--sm fr-text--bold fr-mb-1v">
          {participants.titreDesSuivis}
        </p>
      )}
      <ul className="fr-my-0">
        {participants.suivis.map((suivi) => (
          <Element key={suivi.id} className="fr-mb-0">
            <Link
              className="fr-link fr-link--underline-on-hover fr-text--sm fr-mb-0"
              href={hrefDuBeneficiaire(suivi.id, retour)}
            >
              {suivi.nom}
            </Link>
          </Element>
        ))}
      </ul>
    </>
  ) : null
