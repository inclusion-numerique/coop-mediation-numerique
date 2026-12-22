import Badge from '@codegouvfr/react-dsfr/Badge'
import type { TypeDePortee } from '../../../../domain'
import { badgeDePortee } from '../../../../ui/presenters/badge-de-portee.presenter'

export const DestinationsPossibles = ({
  possibles,
}: {
  possibles: { titre: string; portees: readonly TypeDePortee[] }
}) => (
  <div className="fr-mt-4v fr-background-alt--blue-france fr-px-6v fr-py-4v fr-border-radius--8">
    <p className="fr-mb-3v fr-text--sm">{possibles.titre}&nbsp;:</p>
    <div className="fr-flex fr-flex-gap-2v">
      {possibles.portees.map((portee) => {
        const { libelle, classe } = badgeDePortee(portee, null)
        return (
          <Badge
            key={portee}
            as="p"
            noIcon
            small
            className={`fr-text--nowrap ${classe}`}
          >
            {libelle}
          </Badge>
        )
      })}
    </div>
  </div>
)
