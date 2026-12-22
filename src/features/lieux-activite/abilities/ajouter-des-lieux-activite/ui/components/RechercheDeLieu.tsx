import Button from '@codegouvfr/react-dsfr/Button'
import type { ReactNode } from 'react'
import type { SuggestionAffichee } from '@/features/lieux-activite/abilities/ajouter-des-lieux-activite/ui/presenters/suggestion-de-lieu.presenter'
import type { ComboBoxProps } from '@/libraries/formulaire/fields-components'
import { Input } from '@/libraries/formulaire/fields-components'
import { Options } from '@/libraries/ui/primitives'
import {
  LieuAAjouterOptions,
  type RechercheLieuAAjouter,
  rechercheMinimum,
} from '../forms/LieuAAjouterComboBox'
import { BoutonCreerUnLieu } from './BoutonCreerUnLieu'

type RenduDuComboBox = Parameters<
  ComboBoxProps<SuggestionAffichee, RechercheLieuAAjouter>['children']
>[0]

const echecDeLaRecherche = (enEchec: boolean) =>
  enEchec ? (
    <p className="fr-text--sm fr-text-default--error fr-mb-0">
      La recherche n’a pas abouti, veuillez réessayer.
    </p>
  ) : null

const etatDeLaRecherche = ({
  recherche,
  enCours,
  enEchec,
  nombreDeResultats,
}: {
  recherche: string
  enCours: boolean
  enEchec: boolean
  nombreDeResultats: number
}) => {
  const rechercheFaite = !enCours && recherche.trim().length >= rechercheMinimum
  const rechercheAboutie = rechercheFaite && nombreDeResultats === 0

  return {
    rechercheFaite,
    sansResultat: rechercheAboutie && !enEchec,
    rechercheEnEchec: rechercheAboutie && enEchec,
  }
}

const issueDeLaRecherche = (nonAffiches: number, boutonCreer: ReactNode) => (
  <div>
    {nonAffiches > 0 && (
      <p className="fr-text--sm fr-text-mention--grey fr-mb-2v">
        Précisez votre recherche : {nonAffiches} structures ne sont pas
        affichées.
      </p>
    )}
    {boutonCreer}
  </div>
)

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
  const { rechercheFaite, sansResultat, rechercheEnEchec } = etatDeLaRecherche({
    recherche,
    enCours,
    enEchec,
    nombreDeResultats: optionsProps.items.length,
  })

  const boutonCreer = (
    <BoutonCreerUnLieu
      isPending={isPending}
      onCreer={() => onCreer(recherche)}
    />
  )

  const issue =
    rechercheFaite && optionsProps.items.length > 0
      ? issueDeLaRecherche(nonAffiches, boutonCreer)
      : null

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
