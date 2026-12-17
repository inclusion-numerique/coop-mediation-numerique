import {
  BoutonDInformation,
  InformationDepliable,
  TexteDInformation,
} from '@/libraries/ui/components'

export const BadgeActivite = ({
  activite,
  libelle,
}: {
  activite: 'actif' | 'inactif'
  libelle: string
}) =>
  activite === 'actif' ? (
    <span className="fr-badge fr-badge--no-icon fr-badge--sm fr-badge--success">
      {libelle}
    </span>
  ) : (
    <InformationDepliable>
      <div className="fr-flex fr-align-items-center">
        <span className="fr-badge fr-badge--no-icon fr-badge--sm fr-badge--warning">
          {libelle}
        </span>
        <BoutonDInformation
          icone="question"
          className="fr-position-relative fr-index-10"
          libelle="Plus d’information à propos du statut inactif"
        />
      </div>
      <TexteDInformation className="fr-whitespace-normal">
        Un utilisateur est comptabilisé comme inactif à partir de 30 jours
        d'inactivité (30 jours sans avoir rempli au moins un CRA).
      </TexteDInformation>
    </InformationDepliable>
  )
