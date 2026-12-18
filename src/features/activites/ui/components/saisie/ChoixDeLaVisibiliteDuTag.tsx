import type { ReactNode } from 'react'
import type { ValeursDeCreationDeTag } from '@/features/activites/ui/forms/creation-de-tag.validation'
import type { VisibiliteDuTagDuCra } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'

const APPARENCE: Record<
  VisibiliteDuTagDuCra['_tag'],
  { libelle: string; aide: string; illustration: ReactNode }
> = {
  Personnel: {
    libelle: 'Tag personnel',
    aide: 'Visible uniquement par vous.',
    illustration: (
      <span
        className="ri-account-circle-line fr-line-height-1 fr-text-mention--grey fr-background-contrast--grey fr-p-2w fr-my-2w fr-border-radius--8"
        aria-hidden="true"
      />
    ),
  },
  Equipe: {
    libelle: "Tag d'équipe",
    aide: 'Visible et éditable par les membres de cette équipe.',
    illustration: (
      <span
        className="ri-group-2-line fr-line-height-1 fr-text-title--brown-caramel-sun-425 fr-background-alt--brown-caramel-950 fr-p-2w fr-my-2w fr-border-radius--8"
        aria-hidden="true"
      />
    ),
  },
  Departemental: {
    libelle: 'Tag départemental',
    aide: "Visible par l'ensemble des médiateurs numériques du département.",
    illustration: (
      <span
        className="ri-map-pin-range-line fr-line-height-1 fr-text-default--info fr-background-contrast--info fr-p-2w fr-my-2w fr-border-radius--8"
        aria-hidden="true"
      />
    ),
  },
}

const cleDeLaVisibilite = (
  visibilite:
    | { readonly _tag: 'Personnel' | 'Departemental' }
    | { readonly _tag: 'Equipe'; readonly coordinateurId: string },
): string =>
  visibilite._tag === 'Equipe'
    ? `Equipe:${visibilite.coordinateurId}`
    : visibilite._tag

const libelleDeLaVisibilite = (visibilite: VisibiliteDuTagDuCra) =>
  visibilite._tag === 'Equipe' && visibilite.numero !== null ? (
    <>
      {APPARENCE.Equipe.libelle} {visibilite.numero}{' '}
      <span className="fr-text--sm fr-text-mention--grey">
        (Coordonnée par {visibilite.coordonneePar})
      </span>
    </>
  ) : (
    APPARENCE[visibilite._tag].libelle
  )

const visibiliteChoisie = (visibilite: VisibiliteDuTagDuCra) =>
  visibilite._tag === 'Equipe'
    ? { _tag: visibilite._tag, coordinateurId: visibilite.coordinateurId }
    : { _tag: visibilite._tag }

export const ChoixDeLaVisibiliteDuTag = ({
  visibilites,
  choisie,
  enCours,
  onChoisir,
}: {
  visibilites: readonly VisibiliteDuTagDuCra[]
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
              id={`cra-visibilite-${cle}`}
              name="visibilite"
              value={cle}
              checked={cleDeLaVisibilite(choisie) === cle}
              onChange={() => onChoisir(visibiliteChoisie(option))}
              disabled={enCours}
              className="fr-border-radius--16"
            />
            <label className="fr-label" htmlFor={`cra-visibilite-${cle}`}>
              <span className="fr-flex fr-align-items-center fr-flex-gap-4v">
                <span className="fr-flex-grow-1">
                  {libelleDeLaVisibilite(option)}
                  <span className="fr-hint-text">
                    {APPARENCE[option._tag].aide}
                  </span>
                </span>
                {APPARENCE[option._tag].illustration}
              </span>
            </label>
          </div>
        )
      })}
    </div>
  </fieldset>
)
