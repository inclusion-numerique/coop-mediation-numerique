import {
  BoutonDInformation,
  InformationDepliable,
  TexteDInformation,
} from '@/libraries/ui/components'
import { SEUIL_D_INACTIVITE_EN_JOURS } from '../../domain'
import type { StatutAffiche } from '../presenters/fiche-acteur.presenter'

export const BadgeDeStatut = ({
  statut: { libelle, severite, explique },
}: {
  statut: StatutAffiche
}) => (
  <>
    <span
      className={`fr-badge fr-badge--no-icon fr-badge--${severite} fr-badge--sm`}
    >
      {libelle}
    </span>
    {explique && (
      <InformationDepliable>
        <BoutonDInformation
          icone="question"
          className="fr-my-n1v"
          libelle="Plus d’information à propos du statut inactif"
        />
        <TexteDInformation className="fr-width-full">
          Un utilisateur est comptabilisé comme inactif à partir de{' '}
          {SEUIL_D_INACTIVITE_EN_JOURS} jours d'inactivité (
          {SEUIL_D_INACTIVITE_EN_JOURS} jours sans avoir rempli au moins un
          CRA).
        </TexteDInformation>
      </InformationDepliable>
    )}
  </>
)
