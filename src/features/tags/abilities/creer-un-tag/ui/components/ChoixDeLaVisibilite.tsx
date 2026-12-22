import { APPARENCE_DE_VISIBILITE } from '../../../../ui/labels/apparence-de-visibilite.labels'
import type { ValeursDeCreationDeTag } from '../../action/creer-un-tag.validation'
import {
  cleDeLaVisibilite,
  type OptionDeVisibilite,
} from '../presenters/visibilites.presenter'

const libelleDeLOption = (option: OptionDeVisibilite) =>
  option._tag === 'Equipe' && option.numero !== null ? (
    <>
      {APPARENCE_DE_VISIBILITE.Equipe.libelle} {option.numero}{' '}
      <span className="fr-text--sm fr-text-mention--grey">
        (Coordonnée par {option.coordonneePar})
      </span>
    </>
  ) : (
    APPARENCE_DE_VISIBILITE[option._tag].libelle
  )

const visibiliteDeLOption = (option: OptionDeVisibilite) =>
  option._tag === 'Equipe'
    ? { _tag: option._tag, coordinateurId: option.coordinateurId }
    : { _tag: option._tag }

export const ChoixDeLaVisibilite = ({
  visibilites,
  choisie,
  enCours,
  onChoisir,
}: {
  visibilites: readonly OptionDeVisibilite[]
  choisie: ValeursDeCreationDeTag['visibilite']
  enCours: boolean
  onChoisir: (visibilite: ValeursDeCreationDeTag['visibilite']) => void
}) => (
  <fieldset className="fr-fieldset">
    <legend className="fr-fieldset__legend fr-text--medium">
      Sélectionnez la visibilité de ce tag&nbsp;:
    </legend>
    <div className="fr-fieldset__content">
      {visibilites.map((option) => {
        const cle = cleDeLaVisibilite(option)
        return (
          <div key={cle} className="fr-radio-group fr-radio-rich">
            <input
              type="radio"
              id={`visibilite-${cle}`}
              name="visibilite"
              value={cle}
              checked={cleDeLaVisibilite(choisie) === cle}
              onChange={() => onChoisir(visibiliteDeLOption(option))}
              disabled={enCours}
              className="fr-border-radius--16"
            />
            <label className="fr-label" htmlFor={`visibilite-${cle}`}>
              <span className="fr-flex fr-align-items-center fr-flex-gap-4v">
                <span className="fr-flex-grow-1">
                  {libelleDeLOption(option)}
                  <span className="fr-hint-text">
                    {APPARENCE_DE_VISIBILITE[option._tag].aide}
                  </span>
                </span>
                {APPARENCE_DE_VISIBILITE[option._tag].illustration}
              </span>
            </label>
          </div>
        )
      })}
    </div>
  </fieldset>
)
