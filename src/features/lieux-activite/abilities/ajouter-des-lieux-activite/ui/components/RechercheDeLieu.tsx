import Button from '@codegouvfr/react-dsfr/Button'
import type { SuggestionAffichee } from '@/features/lieux-activite/abilities/ajouter-des-lieux-activite/ui/presenters/suggestion-de-lieu.presenter'
import type { ComboBoxProps } from '@/libraries/formulaire/fields-components'
import { Input } from '@/libraries/formulaire/fields-components'
import { Options } from '@/libraries/ui/primitives'
import {
  LieuAAjouterOptions,
  type RechercheLieuAAjouter,
  rechercheMinimum,
} from '../forms/LieuAAjouterComboBox'

type RenduDuComboBox = Parameters<
  ComboBoxProps<SuggestionAffichee, RechercheLieuAAjouter>['children']
>[0]

const echecDeLaRecherche = (enEchec: boolean) =>
  enEchec ? (
    <p className="fr-text--sm fr-text-default--error fr-mb-0">
      La recherche n’a pas abouti, veuillez réessayer.
    </p>
  ) : null

export const RechercheDeLieu = ({
  isPending,
  onCreer,
  erreur,
  getLabelProps,
  getInputProps,
  getToggleButtonProps,
  payload,
  ...optionsProps
}: RenduDuComboBox & {
  isPending: boolean
  onCreer: (recherche: string) => void
  erreur?: string | undefined
}) => {
  const {
    recherche = '',
    enCours = false,
    enEchec = false,
    nonAffiches = 0,
  } = payload
  const rechercheFaite = !enCours && recherche.trim().length >= rechercheMinimum
  const rechercheAboutie = rechercheFaite && optionsProps.items.length === 0
  const sansResultat = rechercheAboutie && !enEchec
  const rechercheEnEchec = rechercheAboutie && enEchec

  const boutonCreer = (
    <Button
      type="button"
      priority="secondary"
      className="fr-width-full fr-justify-content-center fr-mb-0"
      disabled={isPending}
      onClick={() => onCreer(recherche)}
    >
      Créer un lieu d’activité
    </Button>
  )

  const issue =
    rechercheFaite && optionsProps.items.length > 0 ? (
      <div>
        {nonAffiches > 0 && (
          <p className="fr-text--sm fr-text-mention--grey fr-mb-2v">
            Précisez votre recherche : {nonAffiches} structures ne sont pas
            affichées.
          </p>
        )}
        {boutonCreer}
      </div>
    ) : null

  const proposition = sansResultat ? (
    <div>
      <p className="fr-text--sm fr-text-mention--grey fr-mb-2v">
        Aucun lieu ne correspond à votre recherche.
      </p>
      {boutonCreer}
    </div>
  ) : (
    echecDeLaRecherche(rechercheEnEchec)
  )

  return (
    <>
      <Input
        addonEnd={
          <Button
            title="Rechercher"
            aria-label="Rechercher"
            className="fr-border-left-0"
            iconId="fr-icon-search-line"
            {...getToggleButtonProps({ type: 'button' })}
          />
        }
        isConnected={false}
        {...(erreur === undefined
          ? {}
          : { state: 'error' as const, stateRelatedMessage: erreur })}
        isPending={isPending}
        nativeLabelProps={getLabelProps()}
        nativeInputProps={getInputProps()}
        label="Rechercher un lieu d’activité par nom, adresse ou SIRET"
      />
      <Options
        {...optionsProps}
        {...LieuAAjouterOptions}
        showEmpty={proposition != null}
        footer={issue}
      >
        {proposition}
      </Options>
    </>
  )
}
