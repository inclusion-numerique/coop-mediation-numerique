import { APPARENCE_DE_VISIBILITE } from '../../../../ui/labels/apparence-de-visibilite.labels'
import type { TagAffiche } from '../../../../ui/presenters/tag-affiche.presenter'

export const VisibiliteDuTag = ({ tag }: { tag: TagAffiche }) => {
  if (tag.portee === 'National') {
    return null
  }

  const apparence = APPARENCE_DE_VISIBILITE[tag.portee]

  return (
    <div className="fr-px-4v fr-my-8v fr-border-radius--8 fr-border">
      <div className="fr-flex fr-align-items-center fr-flex-gap-4v">
        <div className="fr-flex-grow-1">
          <p className="fr-text--bold fr-mb-0">
            {tag.equipe === null
              ? apparence.libelle
              : `${apparence.libelle} (${tag.equipe.coordonneePar})`}
          </p>
          <p className="fr-hint-text fr-mb-0">{apparence.aide}</p>
        </div>
        {apparence.illustration}
      </div>
    </div>
  )
}
