import { Fragment } from 'react'
import { Stars } from '@/libraries/ui/components'
import type { Rubrique } from '../../presenters/detail-de-l-activite.presenter'
import { Element } from './Element'

export const Rubriques = ({ rubriques }: { rubriques: readonly Rubrique[] }) =>
  rubriques.map((rubrique) => (
    <Fragment key={rubrique.titre}>
      <p className="fr-text--sm fr-text-mention-grey fr-mb-1v fr-mt-4v">
        {rubrique.titre}
      </p>
      {rubrique._tag === 'Liste' && (
        <ul className="fr-my-0">
          {rubrique.elements.map((element) => (
            <Element key={element}>{element}</Element>
          ))}
        </ul>
      )}
      {rubrique._tag === 'Etoiles' && (
        <div className="fr-flex fr-flex-wrap fr-align-items-center fr-flex-gap-2v">
          <p className="fr-text--sm fr-text--medium fr-mb-0">
            {rubrique.libelle}
          </p>
          <Stars count={rubrique.etoiles} max={3} />
        </div>
      )}
      {rubrique._tag === 'Texte' && (
        <p className="fr-text--sm fr-mb-0 fr-text--medium">{rubrique.texte}</p>
      )}
    </Fragment>
  ))
