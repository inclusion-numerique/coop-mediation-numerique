import Tag from '@codegouvfr/react-dsfr/Tag'
import {
  coordinateurDe,
  type LigneUtilisateur,
  mediateurDe,
} from '@/features/utilisateurs/domain'

export const RolesDeLUtilisateur = ({
  role,
  rattachements,
}: LigneUtilisateur) => (
  <div className="fr-flex fr-flex-gap-2v">
    {role === 'Admin' && <Tag small>Administrateur</Tag>}
    {mediateurDe(rattachements) !== null && <Tag small>Médiateur</Tag>}
    {coordinateurDe(rattachements) !== null && <Tag small>Coordinateur</Tag>}
  </div>
)
